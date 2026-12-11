export const formatPrice = (value) => {
  const num = Number(value || 0);
  return `$${num.toFixed(2)}`;
};

export const formatDate = (isoString) => {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const getApiErrorMessage = (error, fallback = "Something went wrong.") => {
  const data = error?.response?.data;
  if (!data) return error?.message || fallback;
  if (typeof data.error === "string" && data.error !== "Request validation failed.") {
    return data.error;
  }
  if (typeof data.detail === "string") return data.detail;
  if (data.details && typeof data.details === "object") {
    const firstKey = Object.keys(data.details)[0];
    const firstVal = data.details[firstKey];
    if (Array.isArray(firstVal) && firstVal.length > 0) {
      return `${firstKey}: ${firstVal[0]}`;
    }
    if (typeof firstVal === "string") return firstVal;
  }
  if (typeof data === "object") {
    const firstKey = Object.keys(data)[0];
    const firstVal = data[firstKey];
    if (Array.isArray(firstVal) && firstVal.length > 0) {
      return `${firstKey}: ${firstVal[0]}`;
    }
    if (typeof firstVal === "string") return firstVal;
  }
  return fallback;
};

export const STATUS_BADGE_CLASSES = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  PROCESSING: "bg-[#fff0f4] text-[#e40046] border-[#ffc2d4]",
  SHIPPED: "bg-purple-100 text-purple-800 border-purple-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-800 border-rose-200",
};
