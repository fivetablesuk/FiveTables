type ResendSendResult = {
  data?: { id?: string } | null;
  error?: { message?: string } | null;
};

export function assertResendSent(result: ResendSendResult, label: string) {
  if (result.error) {
    throw new Error(result.error.message || `${label} failed`);
  }
  return result.data;
}
