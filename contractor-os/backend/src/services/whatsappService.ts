export const sendWhatsAppMessage = async (phone: string, message: string) => {
  // Demo mode: simulates WhatsApp Cloud API delivery
  return {
    delivered: true,
    phone,
    provider: "WhatsApp Cloud API",
    sentAt: new Date().toISOString(),
    message
  };
};
