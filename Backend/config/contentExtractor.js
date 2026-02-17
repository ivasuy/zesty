export const extractAIContent = (response) => {
  if (!response || !response.content) {
    console.error("AI response is empty or undefined.");
    return null;
  }
  const aiContent = response.content.trim();
  const jsonMatch = aiContent.match(/{[\s\S]*}/);

  if (jsonMatch) {
    try {
      const parsedJSON = JSON.parse(jsonMatch[0]);
      if (parsedJSON.title && parsedJSON.text)
        return { title: parsedJSON.title, text: parsedJSON.text };
      else if (parsedJSON.text) return parsedJSON.text;
    } catch (jsonError) {
      console.error("Failed to parse embedded JSON:", jsonMatch[1]);
    }
  }
  return aiContent;
};
