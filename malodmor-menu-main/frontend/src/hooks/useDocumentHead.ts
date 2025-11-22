import { useEffect } from "react";

interface HeadConfig {
  title: string;
  description: string;
}

export const useDocumentHead = (config: HeadConfig, lang: "en" | "mk") => {
  useEffect(() => {
    // Set the document's language attribute
    document.documentElement.lang = lang;

    // Set the page title
    if (config.title) {
      document.title = config.title;
    }

    // Find and update the meta description tag
    if (config.description) {
      const metaDescription = document.querySelector(
        'meta[name="description"]'
      );
      if (metaDescription) {
        metaDescription.setAttribute("content", config.description);
      }
    }
  }, [config, lang]); // Re-run this effect whenever the config or language changes
};
