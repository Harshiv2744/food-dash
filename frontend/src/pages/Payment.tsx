import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { orderApi } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/CartContext";
import {
  CreditCard, Lock, ShieldCheck, Smartphone, CheckCircle2,
  ArrowLeft, X, Building2, Zap, ChevronRight, Banknote
} from "lucide-react";

type GatewayTab = "upi" | "card" | "netbanking" | "cod";
type GatewayStep = "select" | "otp" | "processing" | "success" | "failed";

const validateUpi = (id: string) => /^[\w.\-]{2,256}@[a-zA-Z]{2,64}$/.test(id.trim());
const validateCardNumber = (n: string) => /^\d{16}$/.test(n.replace(/\s/g, ""));
const validateExpiry = (e: string) => {
  if (!/^\d{2}\/\d{2}$/.test(e)) return false;
  const [mm, yy] = e.split("/").map(Number);
  if (mm < 1 || mm > 12) return false;
  const now = new Date();
  return new Date(2000 + yy, mm - 1, 1) >= new Date(now.getFullYear(), now.getMonth(), 1);
};
const validateCvv = (c: string) => /^\d{3,4}$/.test(c);

const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra", "Punjab National Bank"];

// ── Razorpay-style Gateway Modal ──────────────────────────────────────────────
const GatewayModal = ({
  amount, onSuccess, onClose,
}: { amount: number; onSuccess: (method: string) => void; onClose: () => void }) => {
  const [tab, setTab] = useState<GatewayTab>("upi");
  const [step, setStep] = useState<GatewayStep>("select");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [progress, setProgress] = useState(0);

  // UPI
  const [upiId, setUpiId] = useState("");
  const [upiError, setUpiError] = useState("");

  // Card
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardErrors, setCardErrors] = useState({ name: "", number: "", expiry: "", cvv: "" });

  // Netbanking
  const [selectedBank, setSelectedBank] = useState("");

  const formatCard = (v: string) => v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  const formatExpiry = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  // Simulate processing with progress bar
  const runProcessing = (method: string) => {
    setStep("processing");
    setProgress(0);
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 18 + 5;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        setTimeout(() => { setStep("success"); }, 600);
      }
      setProgress(Math.min(p, 100));
    }, 300);
  };

  const handleProceed = () => {
    if (tab === "upi") {
      if (!upiId.trim()) { setUpiError("UPI ID is required"); return; }
      if (!validateUpi(upiId)) { setUpiError("Invalid UPI ID (e.g. name@upi)"); return; }
      setUpiError("");
      setStep("otp");
    } else if (tab === "card") {
      const e = { name: "", number: "", expiry: "", cvv: "" };
      let ok = true;
      if (!cardName.trim()) { e.name = "Required"; ok = false; }
      if (!validateCardNumber(cardNumber)) { e.number = "Enter valid 16-digit number"; ok = false; }
      if (!validateExpiry(cardExpiry)) { e.expiry = "Enter valid MM/YY"; ok = false; }
      if (!validateCvv(cardCvv)) { e.cvv = "Enter valid CVV"; ok = false; }
      setCardErrors(e);
      if (!ok) return;
      setStep("otp");
    } else if (tab === "netbanking") {
      if (!selectedBank) return;
      runProcessing("CARD");
    } else if (tab === "cod") {
      onSuccess("COD");
    }
  };

  const handleOtp = () => {
    if (otp !== "1234") { setOtpError("Incorrect OTP. Use 1234 for demo."); return; }
    setOtpError("");
    runProcessing(tab === "upi" ? "UPI" : "CARD");
  };

  useEffect(() => {
    if (step === "success") {
      const method = tab === "upi" ? "UPI" : tab === "netbanking" ? "CARD" : "CARD";
      const t = setTimeout(() => onSuccess(method), 1800);
      return () => clearTimeout(t);
    }
  }, [step]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in">

        {/* Gateway Header */}
        <div className="bg-[#2d6a4f] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-none">FoodDash Pay</p>
              <p className="text-white/70 text-xs mt-0.5">Secure Checkout</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-white/70 text-xs">Amount</p>
              <p className="text-white font-bold text-lg leading-none">₹{amount}</p>
            </div>
            {step === "select" && (
              <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Processing step */}
        {step === "processing" && (
          <div className="p-10 flex flex-col items-center gap-5">
            <div className="relative h-20 w-20">
              <div className="absolute inset-0 rounded-full border-4 border-[#2d6a4f]/20" />
              <div className="absolute inset-0 rounded-full border-4 border-t-[#2d6a4f] animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Lock className="h-7 w-7 text-[#2d6a4f]" />
              </div>
            </div>
            <div className="w-full space-y-2">
              <div className="flex justify-between text-sm text-zinc-500 dark:text-zinc-400">
                <span>Processing payment...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2d6a4f] rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <p className="text-xs text-zinc-400 text-center">Please do not close this window</p>
          </div>
        )}

        {/* Success step */}
        {step === "success" && (
          <div className="p-10 flex flex-col items-center gap-4 text-center">
            <div className="h-20 w-20 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-500" />
            </div>
            <div>
              <p className="font-bold text-xl text-zinc-800 dark:text-zinc-100">Payment Successful!</p>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">₹{amount} paid successfully</p>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-5 py-3 w-full text-sm space-y-1">
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>Transaction ID</span>
                <span className="font-mono font-medium text-zinc-700 dark:text-zinc-300">
                  TXN{Math.random().toString(36).slice(2, 10).toUpperCase()}
                </span>
              </div>
            </div>
            <p className="text-xs text-zinc-400">Redirecting to order tracking...</p>
          </div>
        )}

        {/* OTP step */}
        {step === "otp" && (
          <div className="p-6 space-y-5">
            <div className="text-center space-y-1">
              <p className="font-bold text-zinc-800 dark:text-zinc-100">Enter OTP</p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                OTP sent to your registered mobile number
              </p>
              <p className="text-xs text-[#2d6a4f] font-medium">(Demo OTP: 1234)</p>
            </div>
            <div className="space-y-2">
              <Input
                placeholder="Enter 4-digit OTP"
                className={`h-12 rounded-xl text-center text-lg tracking-[0.5em] font-mono ${otpError ? "border-red-500" : ""}`}
                value={otp}
                maxLength={4}
                onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setOtpError(""); }}
              />
              {otpError && <p className="text-xs text-red-500 text-center">{otpError}</p>}
            </div>
            <Button
              className="w-full h-11 bg-[#2d6a4f] hover:bg-[#1b4332] text-white rounded-xl"
              onClick={handleOtp}
              disabled={otp.length !== 4}
            >
              Verify & Pay ₹{amount}
            </Button>
            <button
              className="w-full text-xs text-zinc-400 hover:text-zinc-600 transition-colors"
              onClick={() => { setStep("select"); setOtp(""); setOtpError(""); }}
            >
              ← Change payment method
            </button>
          </div>
        )}

        {/* Select payment method */}
        {step === "select" && (
          <div className="flex">
            {/* Sidebar tabs */}
            <div className="w-32 bg-zinc-50 dark:bg-zinc-800 border-r border-zinc-200 dark:border-zinc-700 flex flex-col py-2">
              {([
                { id: "upi", label: "UPI", icon: Smartphone },
                { id: "card", label: "Card", icon: CreditCard },
                { id: "netbanking", label: "Net Banking", icon: Building2 },
                { id: "cod", label: "Cash on Delivery", icon: Banknote },
              ] as const).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex flex-col items-center gap-1.5 px-3 py-4 text-xs font-medium transition-colors border-l-2 ${
                    tab === id
                      ? "border-[#2d6a4f] text-[#2d6a4f] bg-white dark:bg-zinc-900"
                      : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="flex-1 p-5 space-y-4">
              {tab === "upi" && (
                <>
                  <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">Pay via UPI</p>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-zinc-500">UPI ID</Label>
                    <Input
                      placeholder="yourname@upi"
                      className={`h-10 rounded-lg text-sm ${upiError ? "border-red-500" : ""}`}
                      value={upiId}
                      onChange={(e) => { setUpiId(e.target.value); setUpiError(""); }}
                    />
                    {upiError && <p className="text-xs text-red-500">{upiError}</p>}
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {["@okaxis", "@ybl", "@paytm", "@upi"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setUpiId((prev) => prev.split("@")[0] + s)}
                        className="text-xs px-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:border-[#2d6a4f] hover:text-[#2d6a4f] transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {tab === "card" && (
                <>
                  <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">Debit / Credit Card</p>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-xs text-zinc-500">Card Number</Label>
                      <Input
                        placeholder="4242 4242 4242 4242"
                        className={`h-10 rounded-lg text-sm font-mono ${cardErrors.number ? "border-red-500" : ""}`}
                        value={cardNumber}
                        onChange={(e) => { setCardNumber(formatCard(e.target.value)); setCardErrors((p) => ({ ...p, number: "" })); }}
                        maxLength={19}
                      />
                      {cardErrors.number && <p className="text-xs text-red-500">{cardErrors.number}</p>}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-zinc-500">Cardholder Name</Label>
                      <Input
                        placeholder="Name on card"
                        className={`h-10 rounded-lg text-sm ${cardErrors.name ? "border-red-500" : ""}`}
                        value={cardName}
                        onChange={(e) => { setCardName(e.target.value); setCardErrors((p) => ({ ...p, name: "" })); }}
                      />
                      {cardErrors.name && <p className="text-xs text-red-500">{cardErrors.name}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-zinc-500">Expiry</Label>
                        <Input
                          placeholder="MM/YY"
                          className={`h-10 rounded-lg text-sm ${cardErrors.expiry ? "border-red-500" : ""}`}
                          value={cardExpiry}
                          onChange={(e) => { setCardExpiry(formatExpiry(e.target.value)); setCardErrors((p) => ({ ...p, expiry: "" })); }}
                          maxLength={5}
                        />
                        {cardErrors.expiry && <p className="text-xs text-red-500">{cardErrors.expiry}</p>}
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-zinc-500">CVV</Label>
                        <Input
                          placeholder="•••"
                          type="password"
                          className={`h-10 rounded-lg text-sm ${cardErrors.cvv ? "border-red-500" : ""}`}
                          value={cardCvv}
                          onChange={(e) => { setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4)); setCardErrors((p) => ({ ...p, cvv: "" })); }}
                          maxLength={4}
                        />
                        {cardErrors.cvv && <p className="text-xs text-red-500">{cardErrors.cvv}</p>}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {tab === "netbanking" && (
                <>
                  <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">Select Your Bank</p>
                  <div className="space-y-2">
                    {BANKS.map((bank) => (
                      <button
                        key={bank}
                        onClick={() => setSelectedBank(bank)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm transition-colors ${
                          selectedBank === bank
                            ? "border-[#2d6a4f] bg-[#2d6a4f]/5 text-[#2d6a4f] font-medium"
                            : "border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-zinc-400"
                        }`}
                      >
                        <span>{bank}</span>
                        <ChevronRight className="h-4 w-4 opacity-50" />
                      </button>
                    ))}
                  </div>
                </>
              )}

              {tab === "cod" && (
                <>
                  <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">Cash on Delivery</p>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-800/40 flex items-center justify-center shrink-0">
                        <Banknote className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Pay when your order arrives</p>
                        <p className="text-xs text-amber-600 dark:text-amber-400">Keep exact change ready</p>
                      </div>
                    </div>
                    <ul className="text-xs text-amber-700 dark:text-amber-400 space-y-1 pl-1">
                      <li>• No online payment required</li>
                      <li>• Pay the delivery partner in cash</li>
                      <li>• Amount due: <span className="font-bold">₹{amount}</span></li>
                    </ul>
                  </div>
                </>
              )}

              <Button
                className="w-full h-10 bg-[#2d6a4f] hover:bg-[#1b4332] text-white rounded-xl text-sm mt-2"
                onClick={handleProceed}
                disabled={tab === "netbanking" && !selectedBank}
              >
                {tab === "cod" ? (
                  <><Banknote className="h-3.5 w-3.5 mr-1.5" /> Confirm COD Order</>
                ) : (
                  <><Lock className="h-3.5 w-3.5 mr-1.5" /> Pay ₹{amount}</>
                )}
              </Button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
                <ShieldCheck className="h-3 w-3" /> 256-bit SSL · Secured by FoodDash Pay
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Payment Page ──────────────────────────────────────────────────────────────
const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { clearCart } = useCart();

  const { deliveryAddress, grandTotal, tax, total } = (location.state as any) || {};
  const [showGateway, setShowGateway] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<number | null>(null);
  const [placing, setPlacing] = useState(false);
  const [usedCod, setUsedCod] = useState(false);

  if (!deliveryAddress) {
    navigate("/checkout");
    return null;
  }

  const handleGatewaySuccess = async (method: string) => {
    setShowGateway(false);
    setPlacing(true);
    try {
      const order = await orderApi.place({ deliveryAddress, paymentMethod: method });
      if (method !== "COD") {
        await orderApi.pay(order.id);
      }
      clearCart();
      setUsedCod(method === "COD");
      setPlacedOrderId(order.id);
      setOrderPlaced(true);
    } catch (err: any) {
      toast({ title: "Order failed", description: err.message, variant: "destructive" });
    } finally {
      setPlacing(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="container py-20 max-w-lg animate-fade-in flex flex-col items-center text-center gap-4">
        <div className={`h-24 w-24 rounded-full flex items-center justify-center ${usedCod ? "bg-amber-500/10" : "bg-green-500/10"}`}>
          {usedCod
            ? <Banknote className="h-12 w-12 text-amber-500" />
            : <CheckCircle2 className="h-12 w-12 text-green-500" />
          }
        </div>
        <h1 className="font-display text-3xl font-extrabold">Order Confirmed!</h1>
        <p className="text-muted-foreground">
          {usedCod
            ? "Your order is placed. Pay ₹" + grandTotal + " in cash when it arrives."
            : "Your payment was successful and order is placed."
          }
        </p>
        <div className="bg-muted/50 rounded-xl px-6 py-4 text-sm space-y-2 w-full text-left">
          {usedCod ? (
            <div className="flex justify-between"><span className="text-muted-foreground">Amount Due on Delivery</span><span className="font-bold text-amber-600">₹{grandTotal}</span></div>
          ) : (
            <div className="flex justify-between"><span className="text-muted-foreground">Amount Paid</span><span className="font-bold text-primary">₹{grandTotal}</span></div>
          )}
          <div className="flex justify-between"><span className="text-muted-foreground">Delivery to</span><span className="font-medium truncate max-w-[200px]">{deliveryAddress}</span></div>
        </div>
        <Button className="mt-2 gradient-btn rounded-xl shadow-none hover:scale-100 w-full" onClick={() => navigate(`/orders/${placedOrderId}`)}>
          Track My Order
        </Button>
      </div>
    );
  }

  return (
    <>
      {showGateway && (
        <GatewayModal
          amount={grandTotal}
          onSuccess={handleGatewaySuccess}
          onClose={() => setShowGateway(false)}
        />
      )}

      <div className="container py-8 max-w-lg animate-fade-in">
        <button onClick={() => navigate("/checkout")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Checkout
        </button>

        <h1 className="font-display text-3xl font-extrabold mb-1">Payment</h1>
        <p className="text-muted-foreground text-sm mb-6">Review your order and complete payment</p>

        {/* Order summary */}
        <div className="card-premium rounded-2xl p-5 mb-5 space-y-2">
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>₹{total}</span></div>
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Delivery fee</span><span>₹40</span></div>
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Taxes (5%)</span><span>₹{tax}</span></div>
          <div className="border-t pt-2 flex justify-between font-bold text-xl">
            <span>Total</span><span className="text-primary">₹{grandTotal}</span>
          </div>
          <div className="text-xs text-muted-foreground pt-1">
            Delivering to: <span className="font-medium text-foreground">{deliveryAddress}</span>
          </div>
        </div>

        {/* Pay button */}
        <Button
          className="w-full h-14 gradient-btn rounded-xl shadow-none hover:scale-100 text-base font-bold"
          onClick={() => setShowGateway(true)}
          disabled={placing}
        >
          {placing ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Placing order...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Lock className="h-5 w-5" /> Pay ₹{grandTotal} Securely
            </span>
          )}
        </Button>

        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mt-4">
          <ShieldCheck className="h-3.5 w-3.5" /> Powered by FoodDash Pay · 256-bit SSL
        </div>
      </div>
    </>
  );
};

export default Payment;
