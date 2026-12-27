"use client";

import { useRef } from "react";
import { Route, X } from "lucide-react";
import { DiagramGrid } from "./GiveWayDiagram";

export function DiagramButton({ names }: { names: string[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button type="button" className="diagram-btn" onClick={() => ref.current?.showModal()}>
        <Route size={14} aria-hidden /> Diagram
      </button>
      <dialog
        ref={ref}
        className="diagram-modal"
        onClick={(e) => { if (e.target === ref.current) close(); }}
      >
        <div className="diagram-modal-inner">
          <button type="button" className="icon-btn diagram-close" onClick={close} aria-label="Close diagram">
            <X size={20} />
          </button>
          <DiagramGrid names={names} />
        </div>
      </dialog>
    </>
  );
}
