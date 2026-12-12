"use client";

import { Card } from "@/components/ui/card";
import { Field, FieldError, FieldLabel, FieldDescription } from "@/components/ui/field";
import { type ReactNode, useActionState, useEffect, useRef, useState } from "react";
import { Building2, MapPin, Phone, Route } from "lucide-react";
import { Input } from "@/components/ui/input";
import { checkoutAction } from "@/app/actions/checkout.action";

const deliveryFields = [
  {
    name: "phone",
    label: "Phone number",
    placeholder: "+20 100 000 0000",
    autoComplete: "tel",
    type: "tel",
    icon: Phone,
    help: "The courier will call this number on delivery.",
  },
  {
    name: "city",
    label: "City",
    placeholder: "Cairo",
    autoComplete: "address-level2",
    type: "text",
    icon: Building2,
  },
  {
    name: "address",
    label: "Street address",
    placeholder: "Street name, building, apartment",
    autoComplete: "address-line1",
    type: "text",
    icon: Route,
  },
] as const;

type CheckoutFormProps = {
  delivery: ReactNode;
  summary: ReactNode;
  pricingFingerprint: string;
  requestKey: string;
};

export default function CheckoutForm({ delivery, summary, pricingFingerprint, requestKey }: CheckoutFormProps) {
  const [state, formAction, isPending] = useActionState(checkoutAction, {});
  const [fields, setFields] = useState({ phone: "", city: "", address: "" });
  const errorNotice = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.errors) errorNotice.current?.focus();
  }, [state]);

  return (
    <form
      id="checkout-form"
      action={formAction}
      aria-busy={isPending}
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
    >
      <input type="hidden" name="requestKey" value={requestKey} />
      <input type="hidden" name="pricingFingerprint" value={pricingFingerprint} />
      <div className="space-y-5">
        <Card className="gap-0 py-0">
          <header className="flex items-center gap-3 border-b px-5 py-4 sm:px-6">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
              <MapPin size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">Delivery details</h2>
              <p className="text-sm text-muted-foreground">
                We’ll use these to deliver your order.
              </p>
            </div>
          </header>

          <div className="space-y-5 p-5 sm:p-6">
            {state.errors && (
              <div
                ref={errorNotice}
                role="alert"
                tabIndex={-1}
                className="scroll-mt-36 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
              >
                {state.errors._form?.[0] ??
                  state.errors.pricing?.[0] ??
                  "Check the highlighted fields and try again."}
              </div>
            )}

            {deliveryFields.map((field) => {
              const { name, icon: Icon } = field;
              const error = state.errors?.[name]?.[0];
              const help = "help" in field ? field.help : undefined;
              const description = [error && `${name}-error`, help && `${name}-help`]
                .filter(Boolean)
                .join(" ");

              return (
                <Field key={name} data-invalid={!!error}>
                  <FieldLabel htmlFor={name}>{field.label}</FieldLabel>
                  <div className="relative">
                    <Icon
                      size={17}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      id={name}
                      name={name}
                      type={field.type}
                      value={fields[name]}
                      onChange={(event) =>
                        setFields((current) => ({ ...current, [name]: event.target.value }))
                      }
                      placeholder={field.placeholder}
                      autoComplete={field.autoComplete}
                      readOnly={isPending}
                      aria-invalid={Boolean(error)}
                      aria-describedby={description || undefined}
                      className="h-11 pl-10 text-base sm:text-sm"
                    />
                  </div>
                  {error && <FieldError id={`${name}-error`}>{error}</FieldError>}
                  {help && <FieldDescription id={`${name}-help`}>{help}</FieldDescription>}
                </Field>
              );
            })}
          </div>
        </Card>
        {delivery}
      </div>
      {summary}
    </form>
  );
}
