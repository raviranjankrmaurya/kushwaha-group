"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { DivisionCode, Locale } from "@kushwaha/types";
import { getDictionary, interpolate } from "@kushwaha/i18n";
import { createApiClient, ApiError } from "@kushwaha/api-client";
import { Button, Input, Label, Select, Textarea, FieldError, FieldHint, Alert } from "@kushwaha/ui";

const DIVISIONS: DivisionCode[] = ["AGRO", "MACHINERY", "ENGINEERING", "TRADE", "INFRA"];

function buildSchema(dict: ReturnType<typeof getDictionary>) {
  return z.object({
    customerName: z
      .string()
      .trim()
      .min(2, dict.booking.validation.nameRequired)
      .max(120),
    phone: z
      .string()
      .trim()
      .transform((value) => value.replace(/[\s-]/g, ""))
      .refine((value) => /^(\+91)?[6-9]\d{9}$/.test(value), dict.booking.validation.phoneInvalid),
    village: z.string().trim().max(120).optional(),
    serviceCategory: z.enum(["AGRO", "MACHINERY", "ENGINEERING", "TRADE", "INFRA"], {
      message: dict.booking.validation.categoryRequired,
    }),
    machineOrService: z.string().trim().max(160).optional(),
    preferredDate: z.string().optional(),
    landArea: z.string().trim().max(120).optional(),
    serviceLocation: z.string().trim().max(200).optional(),
    instructions: z.string().trim().max(1000).optional(),
    consent: z.literal(true, { message: dict.booking.validation.consentRequired }),
  });
}

type BookingValues = z.infer<ReturnType<typeof buildSchema>>;

export function BookingForm({
  locale,
  initialMachine,
  initialDivision,
}: {
  locale: Locale;
  initialMachine?: string;
  initialDivision?: DivisionCode;
}) {
  const dict = getDictionary(locale);
  const schema = buildSchema(dict);
  const [reference, setReference] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<BookingValues>({
    defaultValues: {
      customerName: "",
      phone: "",
      village: "",
      serviceCategory: initialDivision ?? "MACHINERY",
      machineOrService: initialMachine ?? "",
      preferredDate: "",
      landArea: "",
      serviceLocation: "",
      instructions: "",
      consent: false as unknown as true,
    },
  });

  const { register, handleSubmit, formState, reset } = form;

  async function onSubmit(values: BookingValues) {
    setSubmitError(null);
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const path = issue.path.join(".") as keyof BookingValues;
        form.setError(path, { type: "validate", message: issue.message });
      }
      return;
    }

    const api = createApiClient();
    try {
      const booking = await api.public.createBooking({
        customerName: parsed.data.customerName,
        phone: parsed.data.phone,
        village: parsed.data.village || undefined,
        serviceCategory: parsed.data.serviceCategory,
        machineOrService: parsed.data.machineOrService || undefined,
        preferredDate: parsed.data.preferredDate || undefined,
        landArea: parsed.data.landArea || undefined,
        serviceLocation: parsed.data.serviceLocation || undefined,
        instructions: parsed.data.instructions || undefined,
        consent: true,
      });
      setReference(booking.reference);
      reset();
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) {
        const entries = Object.entries(error.fieldErrors);
        if (entries.length > 0) {
          for (const [field, message] of entries) {
            form.setError(field as keyof BookingValues, { type: "server", message });
          }
          return;
        }
      }
      setSubmitError(dict.common.error);
    }
  }

  if (reference) {
    return (
      <Alert tone="success" title={dict.booking.successTitle}>
        <p>{interpolate(dict.booking.successBody, { reference })}</p>
        <button
          type="button"
          onClick={() => setReference(null)}
          className="mt-3 text-sm font-semibold text-emerald-800 underline"
        >
          {dict.booking.another}
        </button>
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {submitError ? <Alert tone="error">{submitError}</Alert> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="customerName">{dict.booking.fields.customerName} *</Label>
          <Input
            id="customerName"
            autoComplete="name"
            aria-invalid={Boolean(formState.errors.customerName)}
            {...register("customerName")}
          />
          <FieldError>{formState.errors.customerName?.message}</FieldError>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">{dict.booking.fields.phone} *</Label>
          <Input
            id="phone"
            inputMode="tel"
            autoComplete="tel"
            placeholder="9876543210"
            aria-invalid={Boolean(formState.errors.phone)}
            {...register("phone")}
          />
          <FieldError>{formState.errors.phone?.message}</FieldError>
          <FieldHint>{dict.booking.hints.phone}</FieldHint>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="village">{dict.booking.fields.village}</Label>
          <Input id="village" {...register("village")} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="serviceCategory">{dict.booking.fields.serviceCategory} *</Label>
          <Select
            id="serviceCategory"
            aria-invalid={Boolean(formState.errors.serviceCategory)}
            {...register("serviceCategory")}
          >
            {DIVISIONS.map((code) => (
              <option key={code} value={code}>
                {dict.divisions.items[code].name}
              </option>
            ))}
          </Select>
          <FieldError>{formState.errors.serviceCategory?.message}</FieldError>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="machineOrService">{dict.booking.fields.machineOrService}</Label>
          <Input id="machineOrService" {...register("machineOrService")} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="preferredDate">{dict.booking.fields.preferredDate}</Label>
          <Input id="preferredDate" type="date" {...register("preferredDate")} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="landArea">{dict.booking.fields.landArea}</Label>
          <Input id="landArea" {...register("landArea")} />
          <FieldHint>{dict.booking.hints.landArea}</FieldHint>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="serviceLocation">{dict.booking.fields.serviceLocation}</Label>
          <Input id="serviceLocation" {...register("serviceLocation")} />
          <FieldHint>{dict.booking.hints.serviceLocation}</FieldHint>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="instructions">{dict.booking.fields.instructions}</Label>
          <Textarea id="instructions" rows={4} {...register("instructions")} />
        </div>
      </div>

      <label className="flex items-start gap-3 text-sm text-stone-700">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4 rounded border-stone-300 text-emerald-700 focus:ring-emerald-600"
          aria-invalid={Boolean(formState.errors.consent)}
          {...register("consent")}
        />
        <span>
          {dict.booking.fields.consent}
          <FieldError>{formState.errors.consent?.message}</FieldError>
        </span>
      </label>

      <Button type="submit" size="lg" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? dict.booking.submitting : dict.booking.submit}
      </Button>
    </form>
  );
}
