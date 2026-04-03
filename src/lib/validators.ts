import type {
  AdminLoginInput,
  BodyProfile,
  CheckoutInput,
  FitPreference,
  LoginInput,
  OrderStatus,
  RegisterInput,
} from "@/types/store";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireText(value: unknown, label: string, minimum = 1) {
  const text = String(value ?? "").trim();

  if (text.length < minimum) {
    throw new Error(`Missing ${label}`);
  }

  return text;
}

function optionalText(value: unknown) {
  const text = String(value ?? "").trim();
  return text || undefined;
}

function parsePositiveInteger(value: unknown, label: string) {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`Invalid ${label}`);
  }

  return parsed;
}

export function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function parseCartItemInput(body: unknown) {
  if (!isRecord(body)) {
    throw new Error("Invalid cart payload");
  }

  return {
    productSlug: requireText(body.productSlug, "productSlug"),
    quantity: parsePositiveInteger(body.quantity ?? 1, "quantity"),
    size: optionalText(body.size),
    color: optionalText(body.color),
  };
}

export function parseCartQuantityUpdate(body: unknown) {
  if (!isRecord(body)) {
    throw new Error("Invalid cart payload");
  }

  const quantity = Number(body.quantity);
  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new Error("Invalid quantity");
  }

  return quantity;
}

export function parseCheckoutInput(body: unknown): CheckoutInput {
  if (!isRecord(body)) {
    throw new Error("Invalid checkout payload");
  }

  const checkout: CheckoutInput = {
    name: requireText(body.name, "name", 2),
    email: requireText(body.email, "email", 5).toLowerCase(),
    address: requireText(body.address, "address", 5),
    city: requireText(body.city, "city", 2),
    country: requireText(body.country, "country", 2),
    postalCode: requireText(body.postalCode, "postalCode", 3),
  };

  if (!validateEmail(checkout.email)) {
    throw new Error("Invalid email");
  }

  return checkout;
}

function requirePassword(value: unknown) {
  const password = String(value ?? "");

  if (password.trim().length < 8) {
    throw new Error("Password must be at least 8 characters");
  }

  return password;
}

export function parseRegisterInput(body: unknown): RegisterInput {
  if (!isRecord(body)) {
    throw new Error("Invalid registration payload");
  }

  const input = {
    name: requireText(body.name, "name", 2),
    email: requireText(body.email, "email", 5).toLowerCase(),
    password: requirePassword(body.password),
  };

  if (!validateEmail(input.email)) {
    throw new Error("Invalid email");
  }

  return input;
}

export function parseLoginInput(body: unknown): LoginInput {
  if (!isRecord(body)) {
    throw new Error("Invalid login payload");
  }

  const input = {
    email: requireText(body.email, "email", 5).toLowerCase(),
    password: requirePassword(body.password),
  };

  if (!validateEmail(input.email)) {
    throw new Error("Invalid email");
  }

  return input;
}

export function parseAdminLoginInput(body: unknown): AdminLoginInput {
  if (!isRecord(body)) {
    throw new Error("Invalid login payload");
  }

  return {
    username: requireText(body.username, "username", 3),
    password: requirePassword(body.password),
  };
}

export function parseNewsletterEmail(body: unknown) {
  if (!isRecord(body)) {
    throw new Error("Invalid newsletter payload");
  }

  const email = requireText(body.email, "email", 5).toLowerCase();

  if (!validateEmail(email)) {
    throw new Error("Invalid email");
  }

  return email;
}

export function parseLimit(value: string | null, fallback: number) {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error("Invalid limit");
  }

  return parsed;
}

export function parseOrderStatus(value: unknown): OrderStatus {
  const status = String(value ?? "").trim().toLowerCase();

  if (status === "confirmed" || status === "processing" || status === "fulfilled") {
    return status;
  }

  throw new Error("Invalid order status");
}

export function parseInventoryStock(value: unknown) {
  const stock = Number(value);

  if (!Number.isInteger(stock) || stock < 0) {
    throw new Error("Invalid stock");
  }

  return stock;
}

function parsePositiveNumber(value: unknown, label: string, minimum: number, maximum: number) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < minimum || parsed > maximum) {
    throw new Error(`Invalid ${label}`);
  }

  return parsed;
}

function parseFitPreference(value: unknown): FitPreference {
  const preference = String(value ?? "").trim().toLowerCase();

  if (preference === "tailored" || preference === "true-to-size" || preference === "relaxed") {
    return preference;
  }

  throw new Error("Invalid fitPreference");
}

export function parseTryOnInput(body: unknown): { productSlug: string; profile: BodyProfile } {
  if (!isRecord(body)) {
    throw new Error("Invalid try-on payload");
  }

  const waistValue = body.waistCm;

  return {
    productSlug: requireText(body.productSlug, "productSlug"),
    profile: {
      heightCm: parsePositiveNumber(body.heightCm, "heightCm", 130, 230),
      chestCm: parsePositiveNumber(body.chestCm, "chestCm", 60, 170),
      waistCm:
        waistValue === undefined || waistValue === null || waistValue === ""
          ? undefined
          : parsePositiveNumber(waistValue, "waistCm", 45, 170),
      fitPreference: parseFitPreference(body.fitPreference ?? "true-to-size"),
    },
  };
}

export function parsePhotoDataUrl(value: unknown) {
  const dataUrl = String(value ?? "").trim();

  if (!dataUrl) {
    return undefined;
  }

  if (!dataUrl.startsWith("data:image/")) {
    throw new Error("Invalid photo upload");
  }

  if (dataUrl.length > 6_000_000) {
    throw new Error("Photo upload is too large");
  }

  return dataUrl;
}

export function parseBodyProfile(body: unknown): BodyProfile {
  if (!isRecord(body)) {
    throw new Error("Invalid body profile payload");
  }

  const waistValue = body.waistCm;

  return {
    heightCm: parsePositiveNumber(body.heightCm, "heightCm", 130, 230),
    chestCm: parsePositiveNumber(body.chestCm, "chestCm", 60, 170),
    waistCm:
      waistValue === undefined || waistValue === null || waistValue === ""
        ? undefined
        : parsePositiveNumber(waistValue, "waistCm", 45, 170),
    fitPreference: parseFitPreference(body.fitPreference ?? "true-to-size"),
  };
}

export function parseProfileUpdate(body: unknown): { name: string; bodyProfile?: BodyProfile } {
  if (!isRecord(body)) {
    throw new Error("Invalid profile payload");
  }

  return {
    name: requireText(body.name, "name", 2),
    bodyProfile: body.bodyProfile ? parseBodyProfile(body.bodyProfile) : undefined,
  };
}
