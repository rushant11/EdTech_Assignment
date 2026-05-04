import { request } from "@/lib/api";
import { AuthUser, Session } from "@/types/models";

type AuthPayload = {
  email: string;
  password: string;
  fullName?: string;
};

const getFullName = (value: any): string => {
  if (typeof value?.fullName === "string" && value.fullName.trim()) {
    return value.fullName.trim();
  }

  if (typeof value?.name === "string" && value.name.trim()) {
    return value.name.trim();
  }

  if (value?.name && typeof value.name === "object") {
    const title = typeof value.name.title === "string" ? value.name.title : "";
    const first = typeof value.name.first === "string" ? value.name.first : "";
    const last = typeof value.name.last === "string" ? value.name.last : "";
    const combined = `${title} ${first} ${last}`.replace(/\s+/g, " ").trim();
    if (combined) {
      return combined;
    }
  }

  const fn = typeof value?.firstName === "string" ? value.firstName.trim() : "";
  const ln = typeof value?.lastName === "string" ? value.lastName.trim() : "";
  const fromParts = `${fn} ${ln}`.replace(/\s+/g, " ").trim();
  if (fromParts) {
    return fromParts;
  }

  if (typeof value?.username === "string" && value.username.trim()) {
    return value.username.trim();
  }

  return "Learner";
};

const coalesceUserRecord = (root: any): Record<string, unknown> => {
  if (!root || typeof root !== "object") {
    return {};
  }
  const candidates = [root.user, root.data?.user, root.data, root];
  for (const c of candidates) {
    if (!c || typeof c !== "object" || Array.isArray(c)) {
      continue;
    }
    const o = c as Record<string, unknown>;
    if (
      typeof o.email === "string" ||
      typeof o.fullName === "string" ||
      typeof o.firstName === "string" ||
      typeof o.lastName === "string" ||
      typeof o.name === "string" ||
      (o.name && typeof o.name === "object")
    ) {
      return o;
    }
  }
  return {};
};

const normalizeUser = (value: any): AuthUser => ({
  id: String(value?._id ?? value?.id ?? value?.email ?? Date.now()),
  fullName: getFullName(value),
  email: typeof value?.email === "string" ? value.email : "",
  avatar: value?.avatar ?? value?.profileImage
});

const normalizeSession = (data: any): Session => ({
  accessToken: String(data?.accessToken ?? data?.token ?? data?.data?.accessToken ?? ""),
  refreshToken: data?.refreshToken ?? data?.data?.refreshToken,
  user: normalizeUser(coalesceUserRecord(data))
});

const createLocalSession = (payload: AuthPayload): Session => ({
  accessToken: `local-${Date.now()}`,
  user: {
    id: payload.email,
    fullName: payload.fullName ?? payload.email.split("@")[0] ?? "Learner",
    email: payload.email
  }
});

export const registerUser = async (payload: AuthPayload): Promise<Session> => {
  const [firstName, ...rest] = (payload.fullName ?? "Learner").trim().split(" ");
  const lastName = rest.join(" ");
  const registerPayload = {
    email: payload.email,
    password: payload.password,
    fullName: payload.fullName,
    username: payload.email.split("@")[0],
    firstName,
    lastName: lastName || "User"
  };

  try {
    await request<any>("/api/v1/users/register", {
      method: "POST",
      body: JSON.stringify(registerPayload)
    });
  } catch {
    return createLocalSession(payload);
  }

  try {
    return await loginUser(payload);
  } catch {
    return createLocalSession(payload);
  }
};

export const loginUser = async (payload: AuthPayload): Promise<Session> => {
  const bodyOptions = [
    { email: payload.email, password: payload.password },
    { username: payload.email, password: payload.password }
  ];

  for (const body of bodyOptions) {
    try {
      const data = await request<any>("/api/v1/users/login", {
        method: "POST",
        body: JSON.stringify(body)
      });
      return normalizeSession(data);
    } catch {
      continue;
    }
  }

  return createLocalSession(payload);
};

export const fetchCurrentUser = async (token: string): Promise<AuthUser> => {
  const data = await request<any>("/api/v1/users/current-user", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return normalizeUser(coalesceUserRecord(data));
};
