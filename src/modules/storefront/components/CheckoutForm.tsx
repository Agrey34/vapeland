"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { useShopStore } from "@/store/shop-store";
import { useSessionId } from "@/modules/storefront/hooks/use-session";
import { createOrder, fetchCart } from "@/modules/storefront/api-client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ShippingAddress } from "@/modules/storefront/types";

const COUNTRIES = [
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "Germany",
  "France",
  "Japan",
  "Other",
];

const STEPS = ["Shipping", "Payment", "Review"];

export function CheckoutForm() {
  const [step, setStep] = useState(0);
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    fullName: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    zipCode: "",
    country: "United States",
    phone: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("credit_card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const navigate = useShopStore((s) => s.navigate);
  const setLastOrderId = useShopStore((s) => s.setLastOrderId);
  const setCartItemCount = useShopStore((s) => s.setCartItemCount);
  const sessionId = useSessionId();
  const queryClient = useQueryClient();

  const { data: cartItems = [] } = useQuery({
    queryKey: ["cart", sessionId],
    queryFn: () => fetchCart(sessionId),
    enabled: !!sessionId,
  });

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
    0
  );
  const shipping = subtotal >= 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\D/g, "").slice(0, 16);
    return v.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\D/g, "").slice(0, 4);
    if (v.length >= 3) return v.slice(0, 2) + "/" + v.slice(2);
    return v;
  };

  const validateShipping = (): boolean => {
    const errs: Record<string, string> = {};
    if (!shippingAddress.fullName.trim()) errs.fullName = "Required";
    if (!shippingAddress.addressLine1.trim()) errs.addressLine1 = "Required";
    if (!shippingAddress.city.trim()) errs.city = "Required";
    if (!shippingAddress.state.trim()) errs.state = "Required";
    if (!shippingAddress.zipCode.trim()) errs.zipCode = "Required";
    if (!shippingAddress.country) errs.country = "Required";
    if (!shippingAddress.phone.trim()) errs.phone = "Required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validatePayment = (): boolean => {
    if (paymentMethod === "paypal") return true;
    const errs: Record<string, string> = {};
    const cleanCard = cardNumber.replace(/\s/g, "");
    if (cleanCard.length < 16) errs.cardNumber = "Enter a valid card number";
    if (cardExpiry.length < 5) errs.cardExpiry = "Enter MM/YY";
    if (cardCvv.length < 3) errs.cardCvv = "Enter CVV";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 0 && !validateShipping()) return;
    if (step === 1 && !validatePayment()) return;
    setStep((s) => Math.min(s + 1, 2));
    setErrors({});
  };

  const handleBack = () => {
    setStep((s) => Math.max(s - 1, 0));
    setErrors({});
  };

  const handlePlaceOrder = async () => {
    if (!sessionId || cartItems.length === 0) return;
    setSubmitting(true);
    try {
      const order = await createOrder({
        sessionId,
        shippingAddress,
        paymentMethod,
      });
      setLastOrderId(order.id);
      setCartItemCount(0);
      queryClient.invalidateQueries({ queryKey: ["cart", sessionId] });
      queryClient.invalidateQueries({ queryKey: ["orders", sessionId] });
      toast.success("Order placed successfully!");
      navigate("order-confirmation");
    } catch {
      toast.error("Failed to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-lg text-muted-foreground">
          Your cart is empty. Add some items before checking out.
        </p>
        <Button
          className="mt-4 bg-primary hover:bg-primary/90"
          onClick={() => navigate("home")}
        >
          Continue Shopping
        </Button>
      </div>
    );
  }

  const renderShippingField = (
    label: string,
    field: keyof ShippingAddress,
    placeholder: string,
    type = "text"
  ) => (
    <div className="space-y-1.5">
      <Label htmlFor={field} className="text-sm">
        {label}
      </Label>
      <Input
        id={field}
        type={type}
        placeholder={placeholder}
        value={shippingAddress[field]}
        onChange={(e) =>
          setShippingAddress({ ...shippingAddress, [field]: e.target.value })
        }
        className={errors[field] ? "border-destructive" : ""}
      />
      {errors[field] && (
        <p className="text-xs text-destructive">{errors[field]}</p>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back */}
      <button
        onClick={() => navigate("home")}
        className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <h1 className="text-2xl font-bold">Checkout</h1>

      {/* Progress */}
      <div className="mt-6">
        <div className="mb-2 flex justify-between text-sm">
          {STEPS.map((s, i) => (
            <span
              key={s}
              className={i <= step ? "font-medium text-foreground" : "text-muted-foreground"}
            >
              {s}
            </span>
          ))}
        </div>
        <Progress value={((step + 1) / STEPS.length) * 100} className="h-2" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="mt-8"
        >
          {/* Step 0: Shipping */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Shipping Address</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  {renderShippingField("Full Name", "fullName", "John Doe")}
                </div>
                <div className="sm:col-span-2">
                  {renderShippingField(
                    "Address Line 1",
                    "addressLine1",
                    "123 Main St"
                  )}
                </div>
                <div className="sm:col-span-2">
                  {renderShippingField(
                    "Address Line 2",
                    "addressLine2",
                    "Apt, Suite, etc. (optional)"
                  )}
                </div>
                {renderShippingField("City", "city", "New York")}
                {renderShippingField("State / Province", "state", "NY")}
                {renderShippingField("ZIP Code", "zipCode", "10001")}
                <div className="space-y-1.5">
                  <Label className="text-sm">Country</Label>
                  <Select
                    value={shippingAddress.country}
                    onValueChange={(v) =>
                      setShippingAddress({ ...shippingAddress, country: v })
                    }
                  >
                    <SelectTrigger
                      className={
                        errors.country ? "border-destructive" : ""
                      }
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.country && (
                    <p className="text-xs text-destructive">
                      {errors.country}
                    </p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  {renderShippingField("Phone", "phone", "(555) 123-4567", "tel")}
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button
                  onClick={handleNext}
                  className="bg-primary hover:bg-primary/90"
                >
                  Continue to Payment
                </Button>
              </div>
            </div>
          )}

          {/* Step 1: Payment */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold">Payment Method</h2>
              <RadioGroup
                value={paymentMethod}
                onValueChange={setPaymentMethod}
                className="space-y-3"
              >
                <div className="flex items-center gap-3 rounded-lg border p-4 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                  <RadioGroupItem value="credit_card" id="credit" />
                  <Label htmlFor="credit" className="flex items-center gap-2 cursor-pointer">
                    <CreditCard size={18} />
                    Credit Card
                  </Label>
                </div>
                <div className="flex items-center gap-3 rounded-lg border p-4 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                  <RadioGroupItem value="debit_card" id="debit" />
                  <Label htmlFor="debit" className="flex items-center gap-2 cursor-pointer">
                    <CreditCard size={18} />
                    Debit Card
                  </Label>
                </div>
                <div className="flex items-center gap-3 rounded-lg border p-4 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                  <RadioGroupItem value="paypal" id="paypal" />
                  <Label htmlFor="paypal" className="flex items-center gap-2 cursor-pointer">
                    <CreditCard size={18} />
                    PayPal
                  </Label>
                </div>
              </RadioGroup>

              {paymentMethod !== "paypal" && (
                <div className="space-y-4 rounded-lg border p-4">
                  <div className="space-y-1.5">
                    <Label className="text-sm">Card Number</Label>
                    <Input
                      placeholder="4242 4242 4242 4242"
                      value={cardNumber}
                      onChange={(e) =>
                        setCardNumber(formatCardNumber(e.target.value))
                      }
                      className={
                        errors.cardNumber ? "border-destructive" : ""
                      }
                    />
                    {errors.cardNumber && (
                      <p className="text-xs text-destructive">
                        {errors.cardNumber}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-sm">Expiry</Label>
                      <Input
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) =>
                          setCardExpiry(formatExpiry(e.target.value))
                        }
                        className={
                          errors.cardExpiry ? "border-destructive" : ""
                        }
                      />
                      {errors.cardExpiry && (
                        <p className="text-xs text-destructive">
                          {errors.cardExpiry}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm">CVV</Label>
                      <Input
                        placeholder="123"
                        value={cardCvv}
                        onChange={(e) =>
                          setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                        }
                        className={
                          errors.cardCvv ? "border-destructive" : ""
                        }
                      />
                      {errors.cardCvv && (
                        <p className="text-xs text-destructive">
                          {errors.cardCvv}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-between">
                <Button variant="outline" onClick={handleBack}>
                  Back
                </Button>
                <Button
                  onClick={handleNext}
                  className="bg-primary hover:bg-primary/90"
                >
                  Review Order
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Review */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold">Order Review</h2>

              {/* Shipping summary */}
              <div className="rounded-lg border p-4">
                <h3 className="text-sm font-semibold">Shipping Address</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {shippingAddress.fullName}
                  <br />
                  {shippingAddress.addressLine1}
                  {shippingAddress.addressLine2 &&
                    `, ${shippingAddress.addressLine2}`}
                  <br />
                  {shippingAddress.city}, {shippingAddress.state}{" "}
                  {shippingAddress.zipCode}
                  <br />
                  {shippingAddress.country}
                  <br />
                  {shippingAddress.phone}
                </p>
              </div>

              {/* Payment summary */}
              <div className="rounded-lg border p-4">
                <h3 className="text-sm font-semibold">Payment Method</h3>
                <p className="mt-2 text-sm text-muted-foreground capitalize">
                  {paymentMethod === "credit_card"
                    ? "Credit Card"
                    : paymentMethod === "debit_card"
                    ? "Debit Card"
                    : "PayPal"}
                  {paymentMethod !== "paypal" && cardNumber && (
                    <span> ending in {cardNumber.replace(/\s/g, "").slice(-4)}</span>
                  )}
                </p>
              </div>

              {/* Items */}
              <div className="rounded-lg border p-4">
                <h3 className="mb-3 text-sm font-semibold">Items</h3>
                <div className="space-y-3">
                  {cartItems.map((item) => {
                    const images: string[] = item.product
                      ? JSON.parse(item.product.images || "[]")
                      : [];
                    const img = images[0] || "/images/placeholder.png";
                    return (
                      <div key={item.id} className="flex gap-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                          <Image
                            src={img}
                            alt={item.product?.name || ""}
                            fill
                            className="object-cover"
                            sizes="56px"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium line-clamp-1">
                            {item.product?.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {item.quantity}
                          </p>
                        </div>
                        <p className="text-sm font-medium">
                          ${((item.product?.price ?? 0) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <Separator className="my-3" />

                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>
                      {shipping === 0 ? (
                        <span className="text-emerald-600">Free</span>
                      ) : (
                        `$${shipping.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-base font-semibold">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={handleBack}>
                  Back
                </Button>
                <Button
                  onClick={handlePlaceOrder}
                  disabled={submitting}
                  className="min-w-[160px] bg-primary hover:bg-primary/90"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    "Place Order"
                  )}
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}