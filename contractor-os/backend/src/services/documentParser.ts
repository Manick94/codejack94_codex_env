export const parseDocument = async (fileUrl: string) => {
  // Demo mode: returns structured analysis of a tender/drawing PDF
  return {
    source: fileUrl,
    parsedAt: new Date().toISOString(),
    extractedText:
      "Scope of work includes supply, installation, testing and commissioning of fire detection and alarm system as per NBC 2016 and IS 2189. Works to be completed within 90 days of LOI.",
    sections: [
      {
        heading: "Scope of Work",
        summary: "Supply, install, test and commission fire alarm system per NBC 2016 / IS 2189."
      },
      {
        heading: "Bill of Quantities",
        summary: "72 smoke detectors, 18 manual call points, 2 control panels, 1200m cable."
      },
      {
        heading: "Commercial Terms",
        summary: "Payment: 30% advance, 60% on completion, 10% retention for 12 months."
      },
      {
        heading: "Compliance",
        summary: "All equipment must carry BIS certification and EN54 listing."
      }
    ],
    confidence: 0.94
  };
};
