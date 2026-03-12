export const parseDocument = async (fileUrl: string) => {
  return {
    source: fileUrl,
    extractedText: "Sample extracted text for drawing/tender PDF.",
    sections: ["Scope", "Bill of Quantities", "Commercial Terms"]
  };
};
