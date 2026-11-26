import { useEffect } from 'react';

export function useDocumentTitle(title, description = '') {
  useEffect(() => {
    const prevTitle = document.title;
    if (title) {
      document.title = `${title} | Kade Ceylon`;
    }

    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = description;
    }

    return () => {
      document.title = prevTitle;
    };
  }, [title, description]);
}

export default useDocumentTitle;
