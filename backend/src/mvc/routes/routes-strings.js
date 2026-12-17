
export const authRoutes = {
    REGISTER: "/register",
    LOGIN: "/login",
}

export const investmentRoutes = {
    GET_PLANS: "/plans",
    CREATE_INVESTMENT: "/invest",
    REINVEST: "/reinvest",
    MY_INVESTMENTS: "/my/investments",
}

export const withdrawalRoutes = {
    CREATE_WITHDRAWAL: "/withdraw",
    MY_WITHDRAWALS: "/my/withdrawals",
}

export const dashboardRoutes = {
    DASHBOARD: "/dashboard",
    EARNINGS: "/earnings",
    TEAM: "/team",
    REFERRAL_INFO: "/referral-info",
    DAILY_EARNINGS: "/daily-earnings",
}

export const adminRoutes = {
    GET_INVESTMENTS: "/investments",
    APPROVE_INVESTMENT: "/investments/:id/approve",
    REJECT_INVESTMENT: "/investments/:id/reject",
    OVERVIEW: "/overview",
    SEED_RANKS: "/seed-ranks",
    GET_USERS: "/users",
    GET_USER_EARNINGS: "/users/:id/earnings",
    GET_USER_TEAM: "/users/:id/team",
    RESET_USER_PASSWORD: "/users/:id/reset-password",
    GET_PLANS: "/plans",
    CREATE_PLAN: "/plans",
    UPDATE_PLAN: "/plans/:id",
    DELETE_PLAN: "/plans/:id",
    GET_RANKS: "/ranks",
    CREATE_RANK: "/ranks",
    UPDATE_RANK: "/ranks/:id",
    DELETE_RANK: "/ranks/:id",
}

export const adminWithdrawalRoutes = {
    GET_WITHDRAWALS: "/withdrawals",
    APPROVE_WITHDRAWAL: "/withdrawals/:id/approve",
    REJECT_WITHDRAWAL: "/withdrawals/:id/reject",
}

export const userRoutes={
    REGISTER_USER:"/register",
    LOGIN_USER:"/login",
    GET_USER_PROFILE:"/profile",
    UPDATE_USER_PROFILE:"/update-profile",
    CHANGE_PASSWORD:"/change-password",
    GET_ALL_USERS:"/",
    DELETE_USER:"/delete-user",
    VERIFY_OTP:"/verify-otp",
    RESEND_OTP:"/resend-otp",
    GOOGLE_AUTH:"/google-auth",
    FORGOT_PASSWORD:"/forgot-password",
    RESET_PASSWORD:"/reset-password",
}


