
import React from 'react';

interface StreamCardProps {
  url: string;
  nome: string;
}

export const StreamCard: React.FC<StreamCardProps> = ({ url, nome }) => {
  return (
    <div className="relative rounded-sm overflow-hidden bg-black w-full h-full border border-white/5 group">
      <iframe
        src={url}
        className="w-full h-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
        sandbox="allow-forms allow-scripts allow-pointer-lock allow-same-origin allow-popups allow-presentation"
        allowFullScreen
      ></iframe>
      
      {/* Label que aparece no hover */}
      <div className="absolute top-0 left-0 w-full p-2 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <span className="text-[10px] font-bold text-white uppercase truncate block">{nome}</span>
      </div>
    </div>
  );
};
