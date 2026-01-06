/**
 * Chunks text into logical scenes of approximately 500-1000 tokens
 * Uses paragraph breaks and sentence boundaries for natural chunking
 */
export function chunkText(text: string, targetTokensPerChunk: number = 750): string[] {
  // Rough estimation: 1 token ≈ 4 characters
  const targetCharsPerChunk = targetTokensPerChunk * 4;
  
  const chunks: string[] = [];
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
  
  let currentChunk = '';
  
  for (const paragraph of paragraphs) {
    const trimmedParagraph = paragraph.trim();
    
    // If adding this paragraph would exceed the target, save current chunk and start new one
    if (currentChunk.length > 0 && 
        (currentChunk.length + trimmedParagraph.length) > targetCharsPerChunk) {
      chunks.push(currentChunk.trim());
      currentChunk = trimmedParagraph;
    } else {
      // Add paragraph to current chunk
      if (currentChunk.length > 0) {
        currentChunk += '\n\n' + trimmedParagraph;
      } else {
        currentChunk = trimmedParagraph;
      }
    }
    
    // If a single paragraph is very long, split it by sentences
    if (currentChunk.length > targetCharsPerChunk * 1.5) {
      const sentences = currentChunk.split(/(?<=[.!?])\s+/);
      let sentenceChunk = '';
      
      for (const sentence of sentences) {
        if (sentenceChunk.length > 0 && 
            (sentenceChunk.length + sentence.length) > targetCharsPerChunk) {
          chunks.push(sentenceChunk.trim());
          sentenceChunk = sentence;
        } else {
          sentenceChunk += (sentenceChunk ? ' ' : '') + sentence;
        }
      }
      
      currentChunk = sentenceChunk;
    }
  }
  
  // Add the last chunk if it has content
  if (currentChunk.trim().length > 0) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks;
}

