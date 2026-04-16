/**
 * 贷款计算服务
 * 支持等额本息、等额本金计算
 */

export interface LoanParams {
    totalPrice: number;           // 房屋总价
    downPaymentRate: number;      // 首付比例 (0.2-0.8)
    loanYears: number;            // 贷款年限 (1-30)
    interestRate: number;         // 贷款利率 (年利率%)
    loanType: 'commercial' | 'provident' | 'combined';  // 贷款类型
    repaymentType: 'equalPrincipal' | 'equalInstallment';  // 还款方式
    startDate?: Date;             // 贷款开始日期
}

export interface LoanResult {
    downPayment: number;          // 首付金额
    loanAmount: number;           // 贷款总额
    totalInterest: number;        // 总利息
    totalPayment: number;         // 总还款额
    monthlyPayment: number;       // 月供
    repaymentSchedule: MonthlyRepayment[];  // 还款计划表
    summary: {
        downPaymentRate: number;  // 首付比例
        loanYears: number;        // 贷款年限
        interestRate: number;     // 贷款利率
        totalMonths: number;      // 总期数
    };
}

export interface MonthlyRepayment {
    month: number;                // 期数
    paymentDate: Date;            // 还款日期
    principal: number;            // 本金
    interest: number;             // 利息
    totalPayment: number;         // 本期还款总额
    remainingPrincipal: number;   // 剩余本金
    principalRatio: number;       // 本金占比
    interestRatio: number;        // 利息占比
}

export class LoanCalculator {
    /**
     * 等额本息计算（每月还款额相同）
     */
    static calculateEqualInstallment(params: LoanParams): LoanResult {
        const { totalPrice, downPaymentRate, loanYears, interestRate, startDate = new Date() } = params;
        
        // 验证参数
        this.validateParams(params);
        
        // 计算首付和贷款金额
        const downPayment = totalPrice * downPaymentRate;
        const loanAmount = totalPrice - downPayment;
        
        // 月利率
        const monthlyRate = interestRate / 12 / 100;
        const totalMonths = loanYears * 12;
        
        // 等额本息公式：月供 = [贷款本金 × 月利率 × (1+月利率)^还款月数] ÷ [(1+月利率)^还款月数 - 1]
        const monthlyPayment = loanAmount * 
            (monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
            (Math.pow(1 + monthlyRate, totalMonths) - 1);
        
        // 生成还款计划
        const repaymentSchedule: MonthlyRepayment[] = [];
        let remainingPrincipal = loanAmount;
        
        for (let month = 1; month <= totalMonths; month++) {
            const interest = remainingPrincipal * monthlyRate;
            const principal = monthlyPayment - interest;
            remainingPrincipal -= principal;
            
            // 计算还款日期（每月固定日期）
            const paymentDate = new Date(startDate);
            paymentDate.setMonth(paymentDate.getMonth() + month);
            
            const totalPayment = principal + interest;
            const principalRatio = principal / totalPayment;
            const interestRatio = interest / totalPayment;
            
            repaymentSchedule.push({
                month,
                paymentDate,
                principal: Number(principal.toFixed(2)),
                interest: Number(interest.toFixed(2)),
                totalPayment: Number(totalPayment.toFixed(2)),
                remainingPrincipal: Number(Math.max(0, remainingPrincipal).toFixed(2)),
                principalRatio: Number(principalRatio.toFixed(4)),
                interestRatio: Number(interestRatio.toFixed(4))
            });
        }
        
        const totalPayment = monthlyPayment * totalMonths;
        const totalInterest = totalPayment - loanAmount;
        
        return {
            downPayment: Number(downPayment.toFixed(2)),
            loanAmount: Number(loanAmount.toFixed(2)),
            totalInterest: Number(totalInterest.toFixed(2)),
            totalPayment: Number(totalPayment.toFixed(2)),
            monthlyPayment: Number(monthlyPayment.toFixed(2)),
            repaymentSchedule,
            summary: {
                downPaymentRate,
                loanYears,
                interestRate,
                totalMonths
            }
        };
    }
    
    /**
     * 等额本金计算（每月本金相同，利息递减）
     */
    static calculateEqualPrincipal(params: LoanParams): LoanResult {
        const { totalPrice, downPaymentRate, loanYears, interestRate, startDate = new Date() } = params;
        
        // 验证参数
        this.validateParams(params);
        
        const downPayment = totalPrice * downPaymentRate;
        const loanAmount = totalPrice - downPayment;
        const monthlyRate = interestRate / 12 / 100;
        const totalMonths = loanYears * 12;
        
        // 每月偿还本金
        const monthlyPrincipal = loanAmount / totalMonths;
        
        const repaymentSchedule: MonthlyRepayment[] = [];
        let remainingPrincipal = loanAmount;
        let totalPayment = 0;
        let firstMonthPayment = 0;
        
        for (let month = 1; month <= totalMonths; month++) {
            const interest = remainingPrincipal * monthlyRate;
            const principal = monthlyPrincipal;
            const monthlyPayment = principal + interest;
            
            // 计算还款日期
            const paymentDate = new Date(startDate);
            paymentDate.setMonth(paymentDate.getMonth() + month);
            
            const principalRatio = principal / monthlyPayment;
            const interestRatio = interest / monthlyPayment;
            
            repaymentSchedule.push({
                month,
                paymentDate,
                principal: Number(principal.toFixed(2)),
                interest: Number(interest.toFixed(2)),
                totalPayment: Number(monthlyPayment.toFixed(2)),
                remainingPrincipal: Number(Math.max(0, remainingPrincipal - principal).toFixed(2)),
                principalRatio: Number(principalRatio.toFixed(4)),
                interestRatio: Number(interestRatio.toFixed(4))
            });
            
            totalPayment += monthlyPayment;
            remainingPrincipal -= principal;
            
            if (month === 1) {
                firstMonthPayment = monthlyPayment;
            }
        }
        
        const totalInterest = totalPayment - loanAmount;
        
        return {
            downPayment: Number(downPayment.toFixed(2)),
            loanAmount: Number(loanAmount.toFixed(2)),
            totalInterest: Number(totalInterest.toFixed(2)),
            totalPayment: Number(totalPayment.toFixed(2)),
            monthlyPayment: Number(firstMonthPayment.toFixed(2)),
            repaymentSchedule,
            summary: {
                downPaymentRate,
                loanYears,
                interestRate,
                totalMonths
            }
        };
    }
    
    /**
     * 组合贷款计算（商业贷款 + 公积金贷款）
     */
    static calculateCombinedLoan(params: LoanParams & {
        commercialRatio: number;      // 商业贷款比例
        providentRatio: number;       // 公积金贷款比例
        commercialRate: number;       // 商业贷款利率
        providentRate: number;        // 公积金贷款利率
    }): LoanResult {
        const { totalPrice, downPaymentRate, loanYears, repaymentType, startDate = new Date() } = params;
        const { commercialRatio, providentRatio, commercialRate, providentRate } = params;
        
        // 验证比例总和为1
        if (Math.abs(commercialRatio + providentRatio - 1) > 0.01) {
            throw new Error('商业贷款和公积金贷款比例之和必须为1');
        }
        
        // 计算总贷款金额
        const downPayment = totalPrice * downPaymentRate;
        const totalLoanAmount = totalPrice - downPayment;
        
        // 分别计算商业贷款和公积金贷款
        const commercialAmount = totalLoanAmount * commercialRatio;
        const providentAmount = totalLoanAmount * providentRatio;
        
        // 计算商业贷款部分
        const commercialParams: LoanParams = {
            totalPrice: commercialAmount + downPayment,
            downPaymentRate: downPayment / (commercialAmount + downPayment),
            loanYears,
            interestRate: commercialRate,
            loanType: 'commercial',
            repaymentType,
            startDate
        };
        
        const commercialResult = repaymentType === 'equalPrincipal' 
            ? this.calculateEqualPrincipal(commercialParams)
            : this.calculateEqualInstallment(commercialParams);
        
        // 计算公积金贷款部分
        const providentParams: LoanParams = {
            totalPrice: providentAmount,
            downPaymentRate: 0,  // 公积金贷款无首付
            loanYears,
            interestRate: providentRate,
            loanType: 'provident',
            repaymentType,
            startDate
        };
        
        const providentResult = repaymentType === 'equalPrincipal' 
            ? this.calculateEqualPrincipal(providentParams)
            : this.calculateEqualInstallment(providentParams);
        
        // 合并结果
        const combinedRepaymentSchedule: MonthlyRepayment[] = [];
        const totalMonths = loanYears * 12;
        
        for (let month = 1; month <= totalMonths; month++) {
            const commercial = commercialResult.repaymentSchedule[month - 1];
            const provident = providentResult.repaymentSchedule[month - 1];
            
            const totalPrincipal = commercial.principal + provident.principal;
            const totalInterest = commercial.interest + provident.interest;
            const totalPayment = commercial.totalPayment + provident.totalPayment;
            const remainingPrincipal = commercial.remainingPrincipal + provident.remainingPrincipal;
            
            combinedRepaymentSchedule.push({
                month,
                paymentDate: commercial.paymentDate,
                principal: Number(totalPrincipal.toFixed(2)),
                interest: Number(totalInterest.toFixed(2)),
                totalPayment: Number(totalPayment.toFixed(2)),
                remainingPrincipal: Number(remainingPrincipal.toFixed(2)),
                principalRatio: Number((totalPrincipal / totalPayment).toFixed(4)),
                interestRatio: Number((totalInterest / totalPayment).toFixed(4))
            });
        }
        
        return {
            downPayment: Number(downPayment.toFixed(2)),
            loanAmount: Number(totalLoanAmount.toFixed(2)),
            totalInterest: Number((commercialResult.totalInterest + providentResult.totalInterest).toFixed(2)),
            totalPayment: Number((commercialResult.totalPayment + providentResult.totalPayment).toFixed(2)),
            monthlyPayment: Number((commercialResult.monthlyPayment + providentResult.monthlyPayment).toFixed(2)),
            repaymentSchedule: combinedRepaymentSchedule,
            summary: {
                downPaymentRate,
                loanYears,
                interestRate: Number(((commercialRate * commercialRatio + providentRate * providentRatio) / (commercialRatio + providentRatio)).toFixed(3)),
                totalMonths
            }
        };
    }
    
    /**
     * 提前还款计算
     */
    static calculateEarlyRepayment(
        originalResult: LoanResult,
        earlyRepaymentMonth: number,
        earlyRepaymentAmount: number,
        reduceTerm: boolean = true  // true: 减少月供，false: 缩短期限
    ): {
        newResult: LoanResult;
        savings: {
            interestSaved: number;
            monthsSaved?: number;
            monthlyPaymentReduced?: number;
        };
    } {
        if (earlyRepaymentMonth <= 0 || earlyRepaymentMonth > originalResult.repaymentSchedule.length) {
            throw new Error('提前还款月份无效');
        }
        
        if (earlyRepaymentAmount <= 0) {
            throw new Error('提前还款金额必须大于0');
        }
        
        const originalSchedule = originalResult.repaymentSchedule;
        const remainingMonths = originalResult.summary.totalMonths - earlyRepaymentMonth;
        
        if (remainingMonths <= 0) {
            throw new Error('贷款已还清，无需提前还款');
        }
        
        // 获取提前还款前的剩余本金
        const remainingPrincipalBefore = earlyRepaymentMonth === 1 
            ? originalResult.loanAmount
            : originalSchedule[earlyRepaymentMonth - 2].remainingPrincipal;
        
        if (earlyRepaymentAmount > remainingPrincipalBefore) {
            throw new Error('提前还款金额不能超过剩余本金');
        }
        
        // 计算提前还款后的剩余本金
        const remainingPrincipalAfter = remainingPrincipalBefore - earlyRepaymentAmount;
        
        // 计算原始剩余利息
        let originalRemainingInterest = 0;
        for (let i = earlyRepaymentMonth - 1; i < originalSchedule.length; i++) {
            originalRemainingInterest += originalSchedule[i].interest;
        }
        
        // 根据选择重新计算
        const monthlyRate = originalResult.summary.interestRate / 12 / 100;
        
        if (reduceTerm) {
            // 减少月供，期限不变
            const newMonthlyPayment = remainingPrincipalAfter * 
                (monthlyRate * Math.pow(1 + monthlyRate, remainingMonths)) / 
                (Math.pow(1 + monthlyRate, remainingMonths) - 1);
            
            // 计算新还款计划
            const newRepaymentSchedule: MonthlyRepayment[] = [];
            let newRemainingPrincipal = remainingPrincipalAfter;
            const startDate = new Date(originalSchedule[earlyRepaymentMonth - 1].paymentDate);
            
            for (let month = 1; month <= remainingMonths; month++) {
                const interest = newRemainingPrincipal * monthlyRate;
                const principal = newMonthlyPayment - interest;
                newRemainingPrincipal -= principal;
                
                const paymentDate = new Date(startDate);
                paymentDate.setMonth(paymentDate.getMonth() + month);
                
                newRepaymentSchedule.push({
                    month: earlyRepaymentMonth + month - 1,
                    paymentDate,
                    principal: Number(principal.toFixed(2)),
                    interest: Number(interest.toFixed(2)),
                    totalPayment: Number(newMonthlyPayment.toFixed(2)),
                    remainingPrincipal: Number(Math.max(0, newRemainingPrincipal).toFixed(2)),
                    principalRatio: Number((principal / newMonthlyPayment).toFixed(4)),
                    interestRatio: Number((interest / newMonthlyPayment).toFixed(4))
                });
            }
            
            const newTotalPayment = newMonthlyPayment * remainingMonths;
            const newTotalInterest = newTotalPayment - remainingPrincipalAfter;
            const interestSaved = originalRemainingInterest - newTotalInterest;
            const monthlyPaymentReduced = originalResult.monthlyPayment - newMonthlyPayment;
            
            return {
                newResult: {
                    ...originalResult,
                    monthlyPayment: Number(newMonthlyPayment.toFixed(2)),
                    totalInterest: Number((originalResult.totalInterest - interestSaved).toFixed(2)),
                    totalPayment: Number((originalResult.totalPayment - interestSaved).toFixed(2)),
                    repaymentSchedule: [
                        ...originalSchedule.slice(0, earlyRepaymentMonth - 1),
                        ...newRepaymentSchedule
                    ]
                },
                savings: {
                    interestSaved: Number(interestSaved.toFixed(2)),
                    monthlyPaymentReduced: Number(monthlyPaymentReduced.toFixed(2))
                }
            };
        } else {
            // 缩短期限，月供不变
            // 计算新的还款期数
            let newRemainingMonths = 0;
            let tempPrincipal = remainingPrincipalAfter;
            const monthlyPayment = originalResult.monthlyPayment;
            
            while (tempPrincipal > 0 && newRemainingMonths < remainingMonths) {
                const interest = tempPrincipal * monthlyRate;
                const principal = monthlyPayment - interest;
                tempPrincipal -= principal;
                newRemainingMonths++;
            }
            
            if (tempPrincipal > 0) {
                // 如果月供不足以还清，调整最后一期
                newRemainingMonths++;
            }
            
            // 计算新还款计划
            const newRepaymentSchedule: MonthlyRepayment[] = [];
            let newRemainingPrincipal = remainingPrincipalAfter;
            const startDate = new Date(originalSchedule[earlyRepaymentMonth - 1].paymentDate);
            
            for (let month = 1; month <= newRemainingMonths; month++) {
                const interest = newRemainingPrincipal * monthlyRate;
                let principal, totalPayment;
                
                if (month === newRemainingMonths) {
                    // 最后一期
                    principal = newRemainingPrincipal;
                    totalPayment = principal + interest;
                } else {
                    principal = monthlyPayment - interest;
                    totalPayment = monthlyPayment;
                }
                
                newRemainingPrincipal -= principal;
                
                const paymentDate = new Date(startDate);
                paymentDate.setMonth(paymentDate.getMonth() + month);
                
                newRepaymentSchedule.push({
                    month: earlyRepaymentMonth + month - 1,
                    paymentDate,
                    principal: Number(principal.toFixed(2)),
                    interest: Number(interest.toFixed(2)),
                    totalPayment: Number(totalPayment.toFixed(2)),
                    remainingPrincipal: Number(Math.max(0, newRemainingPrincipal).toFixed(2)),
                    principalRatio: Number((principal / totalPayment).toFixed(4)),
                    interestRatio: Number((interest / totalPayment).toFixed(4))
                });
            }
            
            const newTotalPayment = newRepaymentSchedule.reduce((sum, item) => sum + item.totalPayment, 0);
            const newTotalInterest = newTotalPayment - remainingPrincipalAfter;
            const interestSaved = originalRemainingInterest - newTotalInterest;
            const monthsSaved = remainingMonths - newRemainingMonths;
            
            return {
                newResult: {
                    ...originalResult,
                    totalInterest: Number((originalResult.totalInterest - interestSaved).toFixed(2)),
                    totalPayment: Number((originalResult.totalPayment - interestSaved).toFixed(2)),
                    repaymentSchedule: [
                        ...originalSchedule.slice(0, earlyRepaymentMonth - 1),
                        ...newRepaymentSchedule
                    ]
                },
                savings: {
                    interestSaved: Number(interestSaved.toFixed(2)),
                    monthsSaved
                }
            };
        }
    }
    
    /**
     * 验证参数有效性
     */
    private static validateParams(params: LoanParams): void {
        const { totalPrice, downPaymentRate, loanYears, interestRate } = params;
        
        if (totalPrice <= 0) {
            throw new Error('房屋总价必须大于0');
        }
        
        if (downPaymentRate < 0.2 || downPaymentRate > 0