import withdrawalServices from "./withdrawal-services.js";

export const {
    createWithdrawalService,
    getMyWithdrawalsService,
    getAllWithdrawalsService,
    approveWithdrawalService,
    rejectWithdrawalService
} = withdrawalServices;

