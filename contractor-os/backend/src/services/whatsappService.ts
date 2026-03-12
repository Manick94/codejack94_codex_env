export const sendWhatsAppMessage = async (phone: string, message: string) => {
  return {
    delivered: true,
    phone,
    provider: "WhatsApp Cloud API (mock)",
    message
  };
};
