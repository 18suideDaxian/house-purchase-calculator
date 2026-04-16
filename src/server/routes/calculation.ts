import express from 'express';
import { LoanCalculator, LoanParams } from '../services/loanCalculator';
import { TaxCalculator, TaxParams } from '../services/taxCalculator';
import { FeeCalculator, FeeParams } from '../services/feeCalculator';
import { ReportGenerator } from '../services/reportGenerator';
import { validateCalculationInput } from '../validators/calculationValidator';
import { calculateTotalCost } from '../utils/costCalculator';

const router = express.Router();

// 计算购房总费用（综合计算）
router.post('/', async (req, res) => {
    try {
        const input = req.body;
        
        // 验证输入
        const validationError = validateCalculationInput(input);
        if (validationError) {
            return res.status(400).json({
                success: false,
                error: 'Validation Error',
                message: validationError
            });
        }
        
        // 1. 贷款计算
        const loanParams: LoanParams = {
            totalPrice: input.housePrice,
            downPaymentRate: input.downPaymentRate || 0.3,
            loanYears: input.loanYears || 30,
            interestRate: input.interestRate || 4.2,
            loanType: input.loanType || 'commercial',
            repaymentType: input.repaymentType || 'equalInstallment'
        };
        
        const loanResult = loanParams.repaymentType === 'equalPrincipal' 
            ? LoanCalculator.calculateEqualPrincipal(loanParams)
            : LoanCalculator.calculateEqualInstallment(loanParams);
        
        // 2. 税费计算
        const taxParams: TaxParams = {
            cityCode: input.cityCode || 'bj',
            housePrice: input.housePrice,
            houseArea: input.houseArea || 80,
            isFirstHome: input.isFirstHome !== undefined ? input.isFirstHome : true,
            houseAge: input.houseAge || 3,
            isSellerOnly: input.isSellerOnly !== undefined ? input.isSellerOnly : false,
            transactionType: input.transactionType || 'purchase',
            buyerType: input.buyerType || 'individual',
            sellerType: input.sellerType || 'individual'
        };
        
        const taxResult = taxParams.transactionType === 'purchase' 
            ? TaxCalculator.calculatePurchaseTax(taxParams)
            : TaxCalculator.calculateSaleTax(taxParams);
        
        // 3. 费用计算
        const feeParams: FeeParams = {
            housePrice: input.housePrice,
            loanAmount: loanResult.loanAmount,
            hasAgency: input.hasAgency !== undefined ? input.hasAgency : true,
            needsEvaluation: input.needsEvaluation !== undefined ? input.needsEvaluation : true,
            needsNotarization: input.needsNotarization !== undefined ? input.needsNotarization : false
        };
        
        const feeResult = FeeCalculator.calculate(feeParams);
        
        // 4. 计算总成本
        const totalCost = calculateTotalCost({
            housePrice: input.housePrice,
            loanResult,
            taxResult,
            feeResult
        });
        
        // 5. 生成完整结果
        const result = {
            success: true,
            data: {
                summary: {
                    housePrice: input.housePrice,
                    totalCost: totalCost.totalCost,
                    initialPayment: totalCost.initialPayment,
                    monthlyPayment: loanResult.monthlyPayment,
                    loanYears: loanParams.loanYears,
                    downPaymentRate: loanParams.downPaymentRate
                },
                loan: loanResult,
                tax: taxResult,
                fee: feeResult,
                breakdown: {
                    housePrice: input.housePrice,
                    downPayment: loanResult.downPayment,
                    loanAmount: loanResult.loanAmount,
                    tax: taxResult.totalTax,
                    fee: feeResult.totalFee,
                    otherFees: 0
                },
                metadata: {
                    timestamp: new Date().toISOString(),
                    calculationId: Math.random().toString(36).substring(2, 9),
                    version: '1.0.0'
                }
            }
        };
        
        res.json(result);
        
    } catch (error) {
        console.error('Calculation error:', error);
        res.status(500).json({
            success: false,
            error: 'Calculation Failed',
            message: error instanceof Error ? error.message : 'Unknown error occurred'
        });
    }
});

// 获取计算历史
router.get('/', async (req, res) => {
    try {
        // 这里可以添加数据库查询逻辑
        res.json({
            success: true,
            data: [],
            pagination: {
                page: 1,
                pageSize: 10,
                total: 0
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to fetch calculations'
        });
    }
});

// 获取单个计算记录
router.get('/:id', async (req, res) => {
    try {
        const id = req.params.id;
        // 这里可以添加数据库查询逻辑
        res.json({
            success: true,
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to fetch calculation'
        });
    }
});

// 更新计算记录
router.put('/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const updateData = req.body;
        // 这里可以添加数据库更新逻辑
        res.json({
            success: true,
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to update calculation'
        });
    }
});

// 删除计算记录
router.delete('/:id', async (req, res) => {
    try {
        const id = req.params.id;
        // 这里可以添加数据库删除逻辑
        res.json({
            success: true,
            message: 'Calculation deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to delete calculation'
        });
    }
});

export default router;