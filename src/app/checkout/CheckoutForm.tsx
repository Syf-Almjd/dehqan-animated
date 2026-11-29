"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import ProductVisual from "@/components/ProductVisual";
import { AlertIcon, BagIcon, BankIcon, CashIcon, CheckCircleIcon, LockIcon, TicketIcon } from "@/components/Icons";
import { checkCoupon, placeOrder } from "@/app/actions/checkout";
import { cartSubtotal, useCart } from "@/store/cart";
import { COUNTRIES, MALAYSIA_CITIES, MALAYSIA_STATES, useCheckoutProfile } from "@/store/checkout";
import { money, totals } from "@/lib/format";
import { useMounted } from "@/lib/useMounted";

// Demo bank transfer details shown when user selects Bank Transfer
function BankTransferDetails() {
  return (
    <div className="mt-4 rounded-2xl border-2 border-gold/40 bg-gold/10 p-5 space-y-3">
      <p className="flex items-center gap-2 text-sm font-bold text-forest">
        <BankIcon className="h-4 w-4 shrink-0 text-gold" /> Demo Bank Transfer Details
      </p>
      <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
        <div>
          <p className="label mb-0.5">Bank Name</p>
          <p className="font-semibold text-ink">Demo International Bank</p>
        </div>
        <div>
          <p className="label mb-0.5">Account Name</p>
          <p className="font-semibold text-ink">Dehqan Farms Export Co.</p>
        </div>
        <div>
          <p className="label mb-0.5">Account Number</p>
          <p className="font-mono font-semibold text-ink">1234-5678-9012</p>
        </div>
        <div>
          <p className="label mb-0.5">IBAN / SWIFT</p>
          <p className="font-mono font-semibold text-ink">DEMO0012 / DEMOBANK</p>
        </div>
        <div>
          <p className="label mb-0.5">Routing Number</p>
          <p className="font-mono font-semibold text-ink">021-000-021</p>
        </div>
        <div>
          <p className="label mb-0.5">Reference</p>
          <p className="font-mono font-semibold text-ink">Your order number</p>
        </div>
      </div>
      <p className="flex items-start gap-2 text-xs text-ink/60 border-t border-gold/30 pt-3">
        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <span>Please include your order reference in the payment description. Orders are processed after bank confirmation (1–3 business days).</span>
      </p>
    </div>
  );
}

export default function CheckoutForm({ email, name }: { email: string; name: string }) {
  const router = useRouter();
  const { items, clear, coupon, setCoupon } = useCart();
  const { profile, hasSaved, update, saveAll, reset } = useCheckoutProfile();
  const mounted = useMounted();
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [discount, setDiscount] = useState(0);
  const [pending, start] = useTransition();
  const [checking, startCheck] = useTransition();

  // Seed name/email from signed-in account if local saved profile doesn't have them yet
  useEffect(() => {
    if (!mounted) return;
    const patch: Partial<typeof profile> = {};
    if (name && !profile.name) patch.name = name;
    if (email && !profile.email) patch.email = email;
    if (Object.keys(patch).length > 0) update(patch);
  }, [mounted, name, email, profile.name, profile.email, update]);

  if (!mounted) return <div className="min-h-[60vh]" />;
  const subtotal = cartSubtotal(items);
  const t = totals(subtotal, coupon ? discount : 0);
  const isMalaysia = profile.country === "Malaysia";
  const citySuggestions = isMalaysia
    ? (profile.state && MALAYSIA_CITIES[profile.state]) || Object.values(MALAYSIA_CITIES).flat()
    : [];

  if (!items.length)
    return (
      <div className="py-24 text-center px-5">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-parchment text-forest">
          <BagIcon className="h-8 w-8" />
        </div>
        <p className="font-display mt-4 text-4xl font-bold">Nothing to check out</p>
        <Link href="/products" className="btn btn-primary mt-6">Go shopping</Link>
      </div>
    );

  const apply = (raw: string) =>
    startCheck(async () => {
      const r = await checkCoupon(raw, subtotal);
      if (r.error) { setCoupon(null); setDiscount(0); setCouponMsg({ ok: false, text: r.error }); }
      else { setCoupon(r.code!); setDiscount(r.discount!); setCouponMsg({ ok: true, text: `${r.code} applied – you save ${money(r.discount!)}` }); }
    });

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const cleaned = {
      name: profile.name.trim(),
      email: profile.email.trim(),
      phone: profile.phone.trim(),
      house: profile.house.trim(),
      street: profile.street.trim(),
      city: profile.city.trim(),
      state: profile.state.trim(),
      zip: profile.zip.trim(),
      country: profile.country.trim() || "Malaysia",
      payment: profile.payment,
    };
    saveAll(cleaned);
    const fullAddress = [cleaned.house, cleaned.street].filter(Boolean).join(", ");
    start(async () => {
      const res = await placeOrder({
        items: items.map((i) => ({ id: i.id, qty: i.qty })),
        shipping: {
          name: cleaned.name,
          email: cleaned.email,
          phone: cleaned.phone,
          house: cleaned.house,
          street: cleaned.street,
          address: fullAddress,
          city: cleaned.city,
          state: cleaned.state,
          zip: cleaned.zip,
          country: cleaned.country,
          payment: cleaned.payment,
        },
        coupon,
      });
      if (res.error) return setError(res.error);
      clear();
      router.push(`/orders/${res.orderId}?new=1`);
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-5 sm:py-12">
      {/* Breadcrumb */}
      <ol className="flex flex-wrap items-center gap-2 text-xs font-bold sm:gap-3 sm:text-sm">
        <li className="opacity-50"><Link href="/cart">Cart</Link></li><li className="opacity-30">→</li>
        <li className="rounded-full bg-ink px-3 py-1 text-cream">Details &amp; payment</li><li className="opacity-30">→</li>
        <li className="opacity-50">Done</li>
      </ol>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl font-bold sm:text-5xl lg:text-6xl">Checkout</h1>
        {hasSaved && (profile.name || profile.house || profile.street) && (
          <div className="flex items-center gap-3 rounded-full border border-mint/30 bg-mint/10 px-3.5 py-1.5 text-xs font-bold text-forest">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircleIcon className="h-4 w-4 text-mint shrink-0" />
              Details saved on this device
            </span>
            <button
              type="button"
              onClick={reset}
              className="text-leaf underline underline-offset-2 hover:text-forest"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-[1fr_400px]">
        <form onSubmit={onSubmit} id="checkout" className="space-y-5 sm:space-y-6">

          {/* 1. Contact */}
          <fieldset className="card grid gap-4 p-5 sm:p-6 sm:grid-cols-2">
            <legend className="font-display float-left mb-2 w-full text-xl font-bold sm:text-2xl">1. Contact</legend>
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input
                id="name" name="name" type="text" required autoComplete="name"
                value={profile.name}
                onChange={(e) => update({ name: e.target.value })}
                placeholder="e.g. Ahmad Farhan"
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email" name="email" type="email" required autoComplete="email"
                value={profile.email}
                onChange={(e) => update({ email: e.target.value })}
                placeholder="you@email.com"
                className="input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="phone">Phone <span className="normal-case opacity-50">(for courier delivery)</span></label>
              <input
                id="phone" name="phone" type="tel" autoComplete="tel"
                value={profile.phone}
                onChange={(e) => update({ phone: e.target.value })}
                placeholder={isMalaysia ? "e.g. +60 12-345 6789" : "+1 234 567 8900"}
                className="input"
              />
            </div>
          </fieldset>

          {/* 2. Shipping — Malaysian style */}
          <fieldset className="card grid gap-4 p-5 sm:p-6 sm:grid-cols-2">
            <legend className="font-display float-left mb-2 w-full text-xl font-bold sm:text-2xl">2. Shipping address</legend>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="country">Country</label>
              <select
                id="country" name="country" required autoComplete="country-name"
                value={profile.country}
                onChange={(e) => {
                  const next = e.target.value;
                  update({
                    country: next,
                    // Clear Malaysian state if switching away from Malaysia, or keep if switching back
                    state: next === "Malaysia" && !MALAYSIA_STATES.includes(profile.state as (typeof MALAYSIA_STATES)[number]) ? "" : profile.state,
                  });
                }}
                className="input"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="house">House / Unit / Building No.</label>
              <input
                id="house" name="house" type="text" required autoComplete="address-line1"
                value={profile.house}
                onChange={(e) => update({ house: e.target.value })}
                placeholder={isMalaysia ? "e.g. No. 12, Unit B-10-03, Residensi Vista" : "House / apartment / unit number"}
                className="input"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="street">Street Name / Taman</label>
              <input
                id="street" name="street" type="text" required autoComplete="address-line2"
                value={profile.street}
                onChange={(e) => update({ street: e.target.value })}
                placeholder={isMalaysia ? "e.g. Jalan Bukit Bintang, Taman Tun Dr Ismail" : "Street name & neighbourhood"}
                className="input"
              />
            </div>

            <div>
              <label className="label" htmlFor="state">
                {isMalaysia ? "State / Federal Territory" : "State / Province"}
              </label>
              {isMalaysia ? (
                <select
                  id="state" name="state" required autoComplete="address-level1"
                  value={profile.state}
                  onChange={(e) => update({ state: e.target.value })}
                  className="input"
                >
                  <option value="">Select state…</option>
                  {MALAYSIA_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              ) : (
                <input
                  id="state" name="state" type="text" autoComplete="address-level1"
                  value={profile.state}
                  onChange={(e) => update({ state: e.target.value })}
                  placeholder="State or region"
                  className="input"
                />
              )}
            </div>

            <div>
              <label className="label" htmlFor="city">City / Town</label>
              <input
                id="city" name="city" type="text" required autoComplete="address-level2"
                list={isMalaysia ? "malaysia-cities" : undefined}
                value={profile.city}
                onChange={(e) => update({ city: e.target.value })}
                placeholder={isMalaysia ? "e.g. Shah Alam, Petaling Jaya, Alor Setar" : "City"}
                className="input"
              />
              {isMalaysia && (
                <datalist id="malaysia-cities">
                  {citySuggestions.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="zip">{isMalaysia ? "Postcode" : "ZIP / Postal code"}</label>
              <input
                id="zip" name="zip" type="text" required autoComplete="postal-code"
                inputMode={isMalaysia ? "numeric" : "text"}
                value={profile.zip}
                onChange={(e) => update({ zip: e.target.value })}
                placeholder={isMalaysia ? "e.g. 40150" : "Postal / ZIP code"}
                className="input"
              />
            </div>
          </fieldset>

          {/* 3. Payment */}
          <fieldset className="card p-5 sm:p-6">
            <legend className="font-display float-left mb-3 w-full text-xl font-bold sm:text-2xl">3. Payment method</legend>

            {/* Bank Transfer */}
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-colors ${profile.payment === "bank" ? "border-gold bg-gold/10" : "border-ink/10 hover:border-gold/40"}`}
              onClick={() => update({ payment: "bank" })}
            >
              <input
                type="radio" name="payment" value="bank"
                checked={profile.payment === "bank"}
                onChange={() => update({ payment: "bank" })}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--gold)]"
              />
              <div>
                <p className="flex items-center gap-2 font-bold text-forest"><BankIcon className="h-4 w-4 shrink-0 text-gold" /> Bank Transfer</p>
                <p className="mt-0.5 text-xs text-ink/60">Transfer directly to our bank account. Order confirmed after payment clears.</p>
              </div>
            </label>

            {profile.payment === "bank" && <BankTransferDetails />}

            {/* Cash on Delivery */}
            <label
              className={`mt-3 flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-colors ${profile.payment === "cod" ? "border-leaf bg-leaf/10" : "border-ink/10 hover:border-leaf/30"}`}
              onClick={() => update({ payment: "cod" })}
            >
              <input
                type="radio" name="payment" value="cod"
                checked={profile.payment === "cod"}
                onChange={() => update({ payment: "cod" })}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--leaf)]"
              />
              <div>
                <p className="flex items-center gap-2 font-bold text-forest"><CashIcon className="h-4 w-4 shrink-0 text-leaf" /> Cash on delivery</p>
                <p className="mt-0.5 text-xs text-ink/60">Pay in cash when your order arrives.</p>
              </div>
            </label>
          </fieldset>

          {error && <p role="alert" className="rounded-2xl border-2 border-saffron bg-saffron/10 p-4 text-sm font-bold text-saffron">{error}</p>}
        </form>

        {/* Order Summary */}
        <aside className="card h-fit space-y-4 p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-bold sm:text-2xl">Order summary</h2>
          <ul className="space-y-3">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-3 text-sm">
                <div className="relative shrink-0">
                  <ProductVisual p={i} className="h-14 w-14 rounded-xl border border-ink/15" />
                  <span className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] font-bold text-cream">{i.qty}</span>
                </div>
                <span className="flex-1 font-semibold leading-tight">{i.name}</span>
                <span className="font-bold shrink-0">{money(i.price_cents * i.qty)}</span>
              </li>
            ))}
          </ul>

          <div className="border-t border-ink/10 pt-4">
            {coupon ? (
              <div className="flex items-center justify-between rounded-xl bg-mint/15 px-3 py-2 text-sm font-bold text-mint">
                <span className="inline-flex items-center gap-1.5"><TicketIcon className="h-4 w-4 shrink-0" /> {coupon}</span>
                <button onClick={() => { setCoupon(null); setDiscount(0); setCouponMsg(null); }} className="underline">Remove</button>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); apply(code); }} className="flex gap-2">
                <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Discount code" aria-label="Discount code" className="input py-2 uppercase" />
                <button disabled={checking || !code} className="btn btn-dark py-2 shrink-0">{checking ? "…" : "Apply"}</button>
              </form>
            )}
            {couponMsg && !couponMsg.ok && <p className="mt-2 text-xs font-bold text-saffron">{couponMsg.text}</p>}
            {couponMsg?.ok && coupon && <p className="mt-2 text-xs font-bold text-mint">{couponMsg.text}</p>}
          </div>

          <div className="space-y-1.5 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span className="font-bold">{money(t.subtotal)}</span></div>
            {t.discount > 0 && <div className="flex justify-between text-mint"><span>Discount</span><span className="font-bold">−{money(t.discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span className="font-bold">{t.shipping ? money(t.shipping) : "Free"}</span></div>
          </div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-xl font-bold sm:text-2xl"><span>Total</span><span>{money(t.total)}</span></div>
          <button form="checkout" disabled={pending} className="btn btn-primary w-full py-4 text-base">
            {pending ? "Placing order…" : `Place order · ${money(t.total)}`}
          </button>
          <p className="flex items-center justify-center gap-1.5 text-xs opacity-60">
            <LockIcon className="h-3.5 w-3.5 shrink-0" /> Prices and stock are verified on our server.
          </p>
        </aside>
      </div>
    </div>
  );
}
