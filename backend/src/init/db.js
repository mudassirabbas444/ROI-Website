import mongoose from "mongoose";
import { env, isDevelopment } from "../config/env.js";

if(isDevelopment()){
    mongoose.set("debug",true);
}

// Connection state names for logging
const connectionStateNames = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
};

const getConnectionState = () => {
    const state = mongoose.connection.readyState;
    return `${state} (${connectionStateNames[state] || 'unknown'})`;
};

// Track if event listeners have been set up (to prevent duplicates)
let eventListenersSetup = false;
let isConnecting = false;
let reconnecting = false;

const connectDB=async()=>{
    const startTime = Date.now();
    console.log(`[${new Date().toISOString()}] 🔌 Starting MongoDB connection process...`);
    console.log(`[${new Date().toISOString()}] 📍 Environment: ${env.NODE_ENV}`);
    console.log(`[${new Date().toISOString()}] 🔗 Current connection state: ${getConnectionState()}`);
   
    // Check if already connected
    if (mongoose.connection.readyState === 1) {
        console.log(`[${new Date().toISOString()}] ✅ MongoDB already connected, skipping connection`);
        return;
    }

    // Check if already connecting
    if (mongoose.connection.readyState === 2 || isConnecting) {
        console.log(`[${new Date().toISOString()}] ⏳ MongoDB connection already in progress, waiting...`);
        // Wait for connection to complete
        return new Promise((resolve) => {
            const checkConnection = () => {
                if (mongoose.connection.readyState === 1) {
                    console.log(`[${new Date().toISOString()}] ✅ Connection established`);
                    resolve();
                } else if (mongoose.connection.readyState === 0) {
                    // Connection failed, retry
                    resolve(connectDB());
                } else {
                    setTimeout(checkConnection, 100);
                }
            };
            checkConnection();
        });
    }

    if(!env.MONGODB_URI){
        console.error(`[${new Date().toISOString()}] ❌ MONGODB_URI is not defined in environment variables`);
        throw new Error("MONGODB_URI is not defined in environment variables");
    }

    // Log connection string info (masked in production)
    if(isDevelopment()) {
        console.log(`[${new Date().toISOString()}] 🔑 MONGO_URI: ${env.MONGODB_URI}`);
    } else {
        const uriParts = env.MONGODB_URI?.split('@');
        if (uriParts && uriParts.length > 1) {
            const hostPart = uriParts[1].split('/')[0];
            console.log(`[${new Date().toISOString()}] 🔑 MONGO_URI: ***@${hostPart}`);
        } else {
            console.log(`[${new Date().toISOString()}] 🔑 MONGO_URI: Set (hidden for security)`);
        }
    }

    // Reduced pool size to prevent Atlas connection limit issues
    const connectionOptions={
        serverSelectionTimeoutMS:30000,
        socketTimeoutMS:45000,
        connectTimeoutMS:30000,
        maxPoolSize:5,  // Reduced from 10 to prevent connection limit
        minPoolSize:1   // Reduced from 5 to prevent connection limit
    };

    console.log(`[${new Date().toISOString()}] ⚙️  Connection options:`, {
        serverSelectionTimeoutMS: connectionOptions.serverSelectionTimeoutMS,
        socketTimeoutMS: connectionOptions.socketTimeoutMS,
        connectTimeoutMS: connectionOptions.connectTimeoutMS,
        maxPoolSize: connectionOptions.maxPoolSize,
        minPoolSize: connectionOptions.minPoolSize
    });

    // Set up event listeners only once
    if (!eventListenersSetup) {
        console.log(`[${new Date().toISOString()}] 📡 Setting up MongoDB event listeners...`);
        
        mongoose.connection.on("connecting", () => {
            console.log(`[${new Date().toISOString()}] 🔄 MongoDB connecting...`);
        });

        mongoose.connection.on("connected", () => {
            console.log(`[${new Date().toISOString()}] ✅ MongoDB connected event fired`);
            console.log(`[${new Date().toISOString()}] 📊 Connection state: ${getConnectionState()}`);
            isConnecting = false;
        });

        mongoose.connection.on("open", () => {
            console.log(`[${new Date().toISOString()}] 🟢 MongoDB connection opened`);
        });

        mongoose.connection.on("error", (err) => {
            console.error(`[${new Date().toISOString()}] ❌ MongoDB connection error event:`, err.message);
            console.error(`[${new Date().toISOString()}]    Error details:`, {
                name: err.name,
                message: err.message,
                code: err.code
            });
            isConnecting = false;
        });

        mongoose.connection.on("disconnected", () => {
            console.log(`[${new Date().toISOString()}] ⚠️  MongoDB disconnected`);
            console.log(`[${new Date().toISOString()}] 📊 Connection state: ${getConnectionState()}`);
            isConnecting = false;
            
            // Only reconnect if not already reconnecting and not manually closed
            if(!reconnecting && mongoose.connection.readyState === 0){
                reconnecting = true;
                console.log(`[${new Date().toISOString()}] 🔄 Attempting to reconnect to MongoDB...`);
                setTimeout(() => {
                    connectDB().finally(() => {
                        reconnecting = false;
                        console.log(`[${new Date().toISOString()}] 🔄 Reconnection attempt completed`);
                    });
                }, 5000);
            }
        });

        mongoose.connection.on("reconnected", () => {
            console.log(`[${new Date().toISOString()}] ✅ MongoDB reconnected`);
        });

        mongoose.connection.on("close", () => {
            console.log(`[${new Date().toISOString()}] 🔴 MongoDB connection closed`);
            isConnecting = false;
        });

        eventListenersSetup = true;
    }

    let attemptCount = 0;
    
    const connectionWithRetry=async()=>{
        // Check again before attempting
        if (mongoose.connection.readyState === 1) {
            console.log(`[${new Date().toISOString()}] ✅ Already connected, skipping connection attempt`);
            return;
        }

        if (mongoose.connection.readyState === 2 || isConnecting) {
            console.log(`[${new Date().toISOString()}] ⏳ Connection already in progress, skipping duplicate attempt`);
            return;
        }

        attemptCount++;
        isConnecting = true;
        const attemptStartTime = Date.now();
        console.log(`[${new Date().toISOString()}] 🔄 Attempt #${attemptCount} to connect to MongoDB...`);
        console.log(`[${new Date().toISOString()}] 📊 Connection state before attempt: ${getConnectionState()}`);
        
        try{
            const connectPromise = mongoose.connect(env.MONGODB_URI,connectionOptions);
            console.log(`[${new Date().toISOString()}] ⏳ Waiting for connection (timeout: ${connectionOptions.connectTimeoutMS}ms)...`);
            
            await connectPromise;
            
            const connectionTime = Date.now() - attemptStartTime;
            console.log(`[${new Date().toISOString()}] ✅ MongoDB connected successfully in ${connectionTime}ms`);
            console.log(`[${new Date().toISOString()}] 📊 Connection state: ${getConnectionState()}`);
            console.log(`[${new Date().toISOString()}] 🗄️  Database: ${mongoose.connection.db?.databaseName || 'unknown'}`);
            console.log(`[${new Date().toISOString()}] 🌐 Host: ${mongoose.connection.host || 'unknown'}`);
            console.log(`[${new Date().toISOString()}] 🔌 Port: ${mongoose.connection.port || 'unknown'}`);
            console.log(`[${new Date().toISOString()}] ⏱️  Total connection time: ${Date.now() - startTime}ms`);
            isConnecting = false;
        }
        catch(err){
            isConnecting = false;
            const errorTime = Date.now() - attemptStartTime;
            console.error(`[${new Date().toISOString()}] ❌ MongoDB connection error after ${errorTime}ms:`);
            console.error(`[${new Date().toISOString()}]    Error name: ${err.name}`);
            console.error(`[${new Date().toISOString()}]    Error message: ${err.message}`);
            console.error(`[${new Date().toISOString()}]    Error code: ${err.code || 'N/A'}`);
            if (err.reason) {
                console.error(`[${new Date().toISOString()}]    Error reason: ${err.reason}`);
            }
            console.log(`[${new Date().toISOString()}] 📊 Connection state after error: ${getConnectionState()}`);
            
            // Only retry if not already connected and not already connecting
            if (mongoose.connection.readyState === 0 && !isConnecting) {
                console.log(`[${new Date().toISOString()}] 🔄 Retrying in 5 seconds...`);
                setTimeout(() => {
                    if (mongoose.connection.readyState !== 1 && !isConnecting) {
                        connectionWithRetry();
                    }
                }, 5000);
            }
        }
    }

    await connectionWithRetry();
    
    // Log final connection status
    console.log(`[${new Date().toISOString()}] 🎯 Connection process completed. Final state: ${getConnectionState()}`);
}

export { connectDB };
