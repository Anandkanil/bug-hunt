import { useState, useEffect } from 'react';

export function useTypewriter(text, charDelay = 22, startDelay = 0) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    if (!text) return;

    let i = 0;
    const start = setTimeout(() => {
      const interval = setInterval(() => {
        if (i < text.length) {
          setDisplayed(text.slice(0, i + 1));
          i++;
        } else {
          setDone(true);
          clearInterval(interval);
        }
      }, charDelay);
      return () => clearInterval(interval);
    }, startDelay);

    return () => clearTimeout(start);
  }, [text, charDelay, startDelay]);

  return { displayed, done };
}
