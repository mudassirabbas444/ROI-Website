import { userRouter } from "../mvc/routes/user/user.routes.js";
import uploadRouter from "../mvc/routes/upload/upload.routes.js";
import { authRouter } from "../mvc/routes/auth/auth.routes.js";
import { investmentRouter } from "../mvc/routes/investment/investment.routes.js";
import { adminInvestmentRouter } from "../mvc/routes/investment/admin.routes.js";
import { withdrawalRouter } from "../mvc/routes/withdrawal/withdrawal.routes.js";
import { adminWithdrawalRouter } from "../mvc/routes/withdrawal/admin.routes.js";
import { dashboardRouter } from "../mvc/routes/dashboard/dashboard.routes.js";
import { adminRouter } from "../mvc/routes/admin/admin.routes.js";
import { testRouter } from "../mvc/routes/test/test.routes.js";
import { supportRouter } from "../mvc/routes/support/support.routes.js";
import { paymentAccountRouter } from "../mvc/routes/paymentAccount/paymentAccount.routes.js";
import { adminPaymentAccountRouter } from "../mvc/routes/paymentAccount/admin.routes.js";

export default(app)=>{
    app.use("/api/auth", authRouter);
    app.use("/api", investmentRouter); // /api/plans, /api/invest, /api/my/investments
    app.use("/api", withdrawalRouter); // /api/withdraw, /api/my/withdrawals
    app.use("/api", dashboardRouter); // /api/dashboard, /api/earnings, /api/team
    app.use("/api/support", supportRouter); // /api/support, /api/support/my, /api/support/:id
    app.use("/api/payment-accounts", paymentAccountRouter); // /api/payment-accounts
    app.use("/admin", adminInvestmentRouter); // /admin/investments, /admin/investments/:id/approve
    app.use("/admin", adminWithdrawalRouter); // /admin/withdrawals, /admin/withdrawals/:id/approve
    app.use("/admin", adminRouter); // /admin/overview
    app.use("/admin/payment-accounts", adminPaymentAccountRouter); // /admin/payment-accounts
    app.use("/api", testRouter); // /api/test/daily-roi (admin only)
    app.use("/api/users",userRouter);
    app.use("/api/upload",uploadRouter);
}
