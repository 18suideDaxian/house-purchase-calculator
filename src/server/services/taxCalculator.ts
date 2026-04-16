/**
 * 税费计算服务
 * 支持契税、增值税、个人所得税等计算
 */

export interface TaxParams {
    cityCode: string;           // 城市代码
    housePrice: number;         // 房屋价格
    houseArea: number;          // 房屋面积（平方米）
    isFirstHome: boolean;       // 是否首套房
    houseAge: number;           // 房龄（年）
    isSellerOnly: boolean;      // 是否满五唯一
    transactionType: 'purchase' | 'sale';  // 交易类型：购买/出售
    buyerType: 'individual' | 'company';   // 买方类型：个人/公司
    sellerType: 'individual' | 'company';  // 卖方类型：个人/公司
}

export interface TaxResult {
    deedTax: number;            // 契税
    valueAddedTax: number;      // 增值税
    personalIncomeTax: number;  // 个人所得税
    stampDuty: number;          // 印花税
    landAppreciationTax?: number; // 土地增值税（公司出售）
    totalTax: number;           // 总税费
    breakdown: TaxBreakdown[];  // 明细
    summary: {
        taxRate: number;        // 综合税率
        taxRatio: number;       // 税费占房价比例
    };
}

export interface TaxBreakdown {
    name: string;               // 税种名称
    rate: string;               // 税率（显示用）
    amount: number;             // 税额
    description: string;        // 说明
    isExempt: boolean;          // 是否免征
    exemptionReason?: string;   // 免征原因
}

export class TaxCalculator {
    // 城市政策数据
    private static cityPolicies: Record<string, any> = {
        'bj': { // 北京
            name: '北京',
            deedTax: {
                firstHome: { below90: 0.01, above90: 0.015 },
                secondHome: 0.03,
                thirdHome: 0.04
            },
            valueAddedTax: {
                full2: 0,
                notFull2: 0.056
            },
            personalIncomeTax: {
                full5Only: 0,
                other: 0.01
            },
            stampDuty: {
                purchase: 0,
                sale: 0.0005
            },
            specialRules: {
                purchaseLimit: true,
                loanLimit: true,
                nonBeijingResidentLimit: true
            }
        },
        'sh': { // 上海
            name: '上海',
            deedTax: {
                firstHome: { below90: 0.01, above90: 0.015 },
                secondHome: 0.03,
                thirdHome: 0.03
            },
            valueAddedTax: {
                full2: 0,
                notFull2: 0.056
            },
            personalIncomeTax: {
                full5Only: 0,
                other: {
                    ordinary: 0.01,
                    luxury: 0.02
                }
            },
            stampDuty: {
                purchase: 0.0005,
                sale: 0.0005
            }
        },
        'sz': { // 深圳
            name: '深圳',
            deedTax: {
                firstHome: { below90: 0.01, above90: 0.015 },
                secondHome: 0.03,
                thirdHome: 0.03
            },
            valueAddedTax: {
                full2: 0,
                notFull2: 0.056
            },
            personalIncomeTax: {
                full5Only: 0,
                other: 0.01
            },
            stampDuty: {
                purchase: 0.0005,
                sale: 0.0005
            }
        },
        'gz': { // 广州
            name: '广州',
            deedTax: {
                firstHome: { below90: 0.01, above90: 0.015 },
                secondHome: 0.03,
                thirdHome: 0.03
            },
            valueAddedTax: {
                full2: 0,
                notFull2: 0.056
            },
            personalIncomeTax: {
                full5Only: 0,
                other: 0.01
            },
            stampDuty: {
                purchase: 0.0005,
                sale: 0.0005
            }
        },
        'hz': { // 杭州
            name: '杭州',
            deedTax: {
                firstHome: { below90: 0.01, above90: 0.015 },
                secondHome: 0.03,
                thirdHome: 0.03
            },
            valueAddedTax: {
                full2: 0,
                notFull2: 0.056
            },
            personalIncomeTax: {
                full5Only: 0,
                other: 0.01
            },
            stampDuty: {
                purchase: 0.0005,
                sale: 0.0005
            }
        },
        'cd': { // 成都
            name: '成都',
            deedTax: {
                firstHome: { below90: 0.01, above90: 0.015 },
                secondHome: 0.03,
                thirdHome: 0.03
            },
            valueAddedTax: {
                full2: 0,
                notFull2: 0.056
            },
            personalIncomeTax: {
                full5Only: 0,
                other: 0.01
            },
            stampDuty: {
                purchase: 0.0005,
                sale: 0.0005
            }
        },
        'default': {
            name: '默认',
            deedTax: {
                firstHome: { below90: 0.01, above90: 0.015 },
                secondHome: 0.03,
                thirdHome: 0.03
            },
            valueAddedTax: {
                full2: 0,
                notFull2: 0.056
            },
            personalIncomeTax: {
                full5Only: 0,
                other: 0.01
            },
            stampDuty: {
                purchase: 0.0005,
                sale: 0.0005
            }
        }
    };
    
    /**
     * 计算购房税费
     */
    static calculatePurchaseTax(params: TaxParams): TaxResult {
        const policy = this.cityPolicies[params.cityCode] || this.cityPolicies['default'];
        const breakdown: TaxBreakdown[] = [];
        
        // 验证参数
        this.validateParams(params);
        
        // 1. 计算契税
        const deedTaxResult = this.calculateDeedTax(params, policy);
        breakdown.push(deedTaxResult);
        
        // 2. 计算增值税（购买方不缴纳增值税）
        const vatResult = this.calculateValueAddedTax(params, policy);
        if (vatResult.amount > 0) {
            breakdown.push(vatResult);
        }
        
        // 3. 计算个人所得税（购买方不缴纳）
        // 购买时个人所得税通常由卖方承担
        
        // 4. 计算印花税
        const stampDutyResult = this.calculateStampDuty(params, policy);
        breakdown.push(stampDutyResult);
        
        // 5. 计算土地增值税（如适用）
        if (params.sellerType === 'company') {
            const landTaxResult = this.calculateLandAppreciationTax(params);
            breakdown.push(landTaxResult);
        }
        
        // 汇总结果
        const totalTax = breakdown.reduce((sum, item) => sum + item.amount, 0);
        const taxRate = totalTax / params.housePrice;
        
        return {
            deedTax: deedTaxResult.amount,
            valueAddedTax: vatResult.amount,
            personalIncomeTax: 0, // 购买方不缴纳
            stampDuty: stampDutyResult.amount,
            landAppreciationTax: params.sellerType === 'company' ? 
                breakdown.find(item => item.name === '土地增值税')?.amount : undefined,
            totalTax: Number(totalTax.toFixed(2)),
            breakdown,
            summary: {
                taxRate: Number(taxRate.toFixed(4)),
                taxRatio: Number((taxRate * 100).toFixed(2))
            }
        };
    }
    
    /**
     * 计算售房税费
     */
    static calculateSaleTax(params: TaxParams): TaxResult {
        const policy = this.cityPolicies[params.cityCode] || this.cityPolicies['default'];
        const breakdown: TaxBreakdown[] = [];
        
        // 验证参数
        this.validateParams(params);
        
        // 1. 计算增值税
        const vatResult = this.calculateValueAddedTax(params, policy);
        breakdown.push(vatResult);
        
        // 2. 计算个人所得税
        const personalTaxResult = this.calculatePersonalIncomeTax(params, policy);
        breakdown.push(personalTaxResult);
        
        // 3. 计算印花税
        const stampDutyResult = this.calculateStampDuty(params, policy);
        breakdown.push(stampDutyResult);
        
        // 4. 计算土地增值税（如适用）
        if (params.sellerType === 'company') {
            const landTaxResult = this.calculateLandAppreciationTax(params);
            breakdown.push(landTaxResult);
        }
        
        // 汇总结果
        const totalTax = breakdown.reduce((sum, item) => sum + item.amount, 0);
        const taxRate = totalTax / params.housePrice;
        
        return {
            deedTax: 0, // 卖方不缴纳契税
            valueAddedTax: vatResult.amount,
            personalIncomeTax: personalTaxResult.amount,
            stampDuty: stampDutyResult.amount,
            landAppreciationTax: params.sellerType === 'company' ? 
                breakdown.find(item => item.name === '土地增值税')?.amount : undefined,
            totalTax: Number(totalTax.toFixed(2)),
            breakdown,
            summary: {
                taxRate: Number(taxRate.toFixed(4)),
                taxRatio: Number((taxRate * 100).toFixed(2))
            }
        };
    }
    
    /**
     * 计算契税
     */
    private static calculateDeedTax(params: TaxParams, policy: any): TaxBreakdown {
        let deedTax = 0;
        let rate = '0%';
        let description = '';
        let isExempt = false;
        let exemptionReason = '';
        
        if (params.transactionType === 'purchase') {
            if (params.isFirstHome) {
                if (params.houseArea <= 90) {
                    deedTax = params.housePrice * policy.deedTax.firstHome.below90;
                    rate = `${policy.deedTax.firstHome.below90 * 100}%`;
                    description = '首套房且面积≤90㎡';
                } else {
                    deedTax = params.housePrice * policy.deedTax.firstHome.above90;
                    rate = `${policy.deedTax.firstHome.above90 * 100}%`;
                    description = '首套房且面积>90㎡';
                }
            } else {
                // 判断是否为第三套房
                const isThirdHome = false; // 这里需要根据用户实际情况判断
                if (isThirdHome && policy.deedTax.thirdHome) {
                    deedTax = params.housePrice * policy.deedTax.thirdHome;
                    rate = `${policy.deedTax.thirdHome * 100}%`;
                    description = '第三套房';
                } else {
                    deedTax = params.housePrice * policy.deedTax.secondHome;
                    rate = `${policy.deedTax.secondHome * 100}%`;
                    description = '二套房';
                }
            }
            
            // 检查是否有特殊免征情况
            if (params.buyerType === 'company') {
                // 公司购买可能有不同规则
                description += '（公司购买）';
            }
        } else {
            // 卖方不缴纳契税
            isExempt = true;
            exemptionReason = '契税由购买方承担';
            description = '卖方不缴纳契税';
        }
        
        return {
            name: '契税',
            rate,
            amount: Number(deedTax.toFixed(2)),
            description,
            isExempt,
            exemptionReason
        };
    }
    
    /**
     * 计算增值税
     */
    private static calculateValueAddedTax(params: TaxParams, policy: any): TaxBreakdown {
        let vat = 0;
        let rate = '0%';
        let description = '';
        let isExempt = false;
        let exemptionReason = '';
        
        if (params.transactionType === 'sale') {
            // 卖方缴纳增值税
            if (params.houseAge >= 2) {
                // 满2年免征
                isExempt = true;
                exemptionReason = '房产持有满2年';
                description = '满2年，免征增值税';
            } else {
                vat = params.housePrice * policy.valueAddedTax.notFull2;
                rate = `${policy.valueAddedTax.notFull2 * 100}%`;
                description = '房产持有未满2年';
            }
            
            // 如果是普通住宅且满2年，可能享受优惠政策
            if (params.houseAge >= 2 && this.isOrdinaryResidence(params)) {
                isExempt = true;
                exemptionReason = '普通住宅且持有满2年';
                description = '普通住宅满2年，免征增值税';
            }
        } else {
            // 购买方不缴纳增值税
            isExempt = true;
            exemptionReason = '增值税由卖方承担';
            description = '购买方不缴纳增值税';
        }
        
        return {
            name: '增值税',
            rate,
            amount: Number(vat.toFixed(2)),
            description,
            isExempt,
            exemptionReason
        };
    }
    
    /**
     * 计算个人所得税
     */
    private static calculatePersonalIncomeTax(params: TaxParams, policy: any): TaxBreakdown {
        let personalTax = 0;
        let rate = '0%';
        let description = '';
        let isExempt = false;
        let exemptionReason = '';
        
        if (params.transactionType === 'sale' && params.sellerType === 'individual') {
            // 个人出售房产缴纳个人所得税
            if (params.isSellerOnly && params.houseAge >= 5) {
                // 满五唯一免征
                isExempt = true;
                exemptionReason = '满五唯一';
                description = '房产持有满5年且为家庭唯一住房';
            } else {
                // 按核定征收1%或差额20%
                const taxMethod = this.determinePersonalTaxMethod(params);
                
                if (taxMethod === 'fixed') {
                    // 核定征收：总价的1%
                    personalTax = params.housePrice * 0.01;
                    rate = '1%';
                    description = '按核定征收1%计算';
                } else {
                    // 差额征收：差额的20%
                    // 需要知道原购买价格，这里简化处理
                    const originalPrice = params.housePrice * 0.7; // 假设原价为现价的70%
                    const profit = params.housePrice - originalPrice;
                    if (profit > 0) {
                        personalTax = profit * 0.2;
                        rate = '20%';
                        description = '按差额的20%计算';
                    } else {
                        isExempt = true;
                        exemptionReason = '无增值收益';
                        description = '出售价格低于原价，无个人所得税';
                    }
                }
            }
        } else {
            // 购买方或公司不缴纳个人所得税
            isExempt = true;
            exemptionReason = params.transactionType === 'purchase' 
                ? '个人所得税由卖方承担' 
                : '公司不缴纳个人所得税';
            description = '不适用';
        }
        
        return {
            name: '个人所得税',
            rate,
            amount: Number(personalTax.toFixed(2)),
            description,
            isExempt,
            exemptionReason
        };
    }
    
    /**
     * 计算印花税
     */
    private static calculateStampDuty(params: TaxParams, policy: any): TaxBreakdown {
        let stampDuty = 0;
        let rate = '0%';
        let description = '';
        let isExempt = false;
        
        // 住宅交易印花税政策
        if (params.transactionType === 'purchase') {
            // 购买方印花税
            if (policy.stampDuty.purchase > 0) {
                stampDuty = params.housePrice * policy.stampDuty.purchase;
                rate = `${policy.stampDuty.purchase * 100}%`;
                description = '购买方印花税';
            } else {
                isExempt = true;
                description = '住宅购买免征印花税';
            }
        } else {
            // 出售方印花税
            if (policy.stampDuty.sale > 0) {
                stampDuty = params.housePrice * policy.stampDuty.sale;
                rate = `${policy.stampDuty.sale * 100}%`;
                description = '出售方印花税';
            } else {
                isExempt = true;
                description = '住宅出售免征印花税';
            }
        }
        
        // 非住宅交易
        if (!this.isResidentialProperty(params)) {
            stampDuty = params.housePrice * 0.0005; // 非住宅0.05%
            rate = '0.05%';
            description = '非住宅印花税';
            isExempt = false;
        }
        
        return {
            name: '印花税',
            rate,
            amount: Number(stampDuty.toFixed(2)),
            description,
            isExempt
        };
    }
    
    /**
     * 计算土地增值税（公司出售房产）
     */
    private static calculateLandAppreciationTax(params: TaxParams): TaxBreakdown {
        if (params.sellerType !== 'company' || params.transactionType !== 'sale') {
            return {
                name: '土地增值税',
                rate: '0%',
                amount: 0,
                description: '不适用',
                isExempt: true
            };
        }
        
        //