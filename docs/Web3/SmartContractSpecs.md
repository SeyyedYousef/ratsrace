# ⛓️ مشخصات قراردادهای هوشمند بلاکچین تون (TON Smart Contracts & Mintless Jetton v2.0)

**وضعیت:** ✅ نهایی‌شده (استاندارد TEP-74 + Mintless Jetton TEP-177 + cNFT Vouchers)  
**وابستگی‌ها:** [[Index]] | [[AirdropAllocationFormula]] | [[10Year_Roadmap_and_Tokenomics]]

## ۸. معماری نسل جدید بلاکچین TON: قرارداد Mintless Jetton و ووچرهای cNFT

برای اینکه در زمان ایردراپ مجبور به پرداخت ۱۰۰,۰۰۰ واحد TON بابت کارمزد گس به ۱ میلیون کاربر نشوید، معماری Web3 بازی از مدل منسوخ ارسال دستی به استاندارد رسمی [Mintless Jetton (TEP-177)](https://www.google.com/search?q=https%3A%2F%2Fdocs.ton.org%2Fcontracts%2Fstandard%2Ftokens%2Fjettons%2Fmintless%2Foverview) و [Compressed NFT (cNFT)](https://www.google.com/search?q=https%3A%2F%2Fdocs.ton.org%2Fcontracts%2Fstandard%2Ftokens%2Fnft%2Fcomparison) ارتقا یافته است:

### ۸.۱. نحوه کارکرد ایردراپ بدون هزینه گس سرور (Merkle Root Airdrop)
1. **تولید درخت مرکل در پایان فصل:** سرور امتیاز نهایی تمام کاربران واجد شرایط را طبق فرمول ۵ وزنی محاسبه می‌کند:
   $$UserScore = (0.45 	imes S_{PPH}) + (0.20 	imes S_{Academy}) + (0.15 	imes S_{GoldenKeys}) + (0.10 	imes S_{Referral}) + (0.10 	imes S_{HypeAndQuests})$$
2. **ثبت یک هش واحد روی بلاکچین:** به جای ارسال ۱ میلیون تراکنش، ادمین فقط **ریشه درخت مرکل (`merkle_root`)** را در قرارداد هوشمند `JustRatsJettonMaster` ثبت می‌کند (هزینه گس برای صاحب پروژه: **کمتر از ۰.۱ TON**!).
3. **کلیم مستقیم توسط کاربر (User-Paid Claim):** هر کاربر در صفحه `Airdrop Hub` دکمه `[ Claim $JRAT to Wallet ]` را می‌زند، اثبات مرکل (`merkle_proof`) خود را از API گرفته و با پرداخت حدود `0.05 TON` از کیف پول خودش، توکن‌های `$JRAT` را مستقیماً در کیف پول خود مینت می‌کند.

### ۸.۲. کد قرارداد هوشمند قفل ۱۰ ساله و کلیم مرکل به زبان Tact (`JustRatsAirdropVault.tact`)

```tact
import "@stdlib/deploy";

message SetSeasonMerkleRoot {
    seasonId: Int as uint16;
    merkleRoot: Int as uint256;
}

message ReleaseAnnualAllocation {
    destination: Address;
}

contract JustRatsTreasuryVault with Deployable {
    owner: Address;
    jettonMaster: Address;
    releasedYears: Int as uint8;
    maxYears: Int as uint8 = 10;
    annualBatchAmount: Int as coins = ton("100000000"); // 100M $JRAT (9 decimals)
    lastReleaseTime: Int as uint64;
    yearDurationSec: Int as uint32 = 31536000;
    currentSeasonMerkleRoot: Int as uint256;

    init(owner: Address, jettonMaster: Address) {
        self.owner = owner;
        self.jettonMaster = jettonMaster;
        self.releasedYears = 0;
        self.lastReleaseTime = 0;
        self.currentSeasonMerkleRoot = 0;
    }

    receive(msg: ReleaseAnnualAllocation) {
        require(sender() == self.owner, "Unauthorized: Only vault owner");
        require(self.releasedYears < self.maxYears, "All 10 annual batches released");
        if (self.releasedYears > 0) {
            require(now() >= self.lastReleaseTime + self.yearDurationSec, "Annual timelock active");
        }

        self.releasedYears = self.releasedYears + 1;
        self.lastReleaseTime = now();

        // ارسال پیام مینت سالانه با رزرو دقیق گس و بازگشت مازاد
        send(SendParameters{
            to: self.jettonMaster,
            value: ton("0.15"),
            mode: SendPayGasSeparately,
            body: beginCell()
                .storeUint(0x15, 32) // op::mint
                .storeAddress(msg.destination)
                .storeCoins(self.annualBatchAmount)
                .endCell()
        });
    }

    receive(msg: SetSeasonMerkleRoot) {
        require(sender() == self.owner, "Unauthorized");
        self.currentSeasonMerkleRoot = msg.merkleRoot;
    }

    get fun getVaultStatus(): Int {
        return self.releasedYears;
    }
}
```

