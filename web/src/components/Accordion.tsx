"use client";
import { useState } from "react";
import { ChevronDown, CheckCircle2, FlaskConical } from "lucide-react";
import TooltipParser from "./TooltipParser";

interface AccordionProps {
    aspect: {
        aspect_name: string;
        feedback: string;
        suggestions: string[];
    };
}

export default function Accordion({ aspect }: AccordionProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className={`bg-surface/40 backdrop-blur-md border border-border-subtle rounded-2xl transition-all duration-300 mb-4 group ${isOpen ? "ring-1 ring-primary/30 shadow-[0_0_20px_rgba(166,236,224,0.1)]" : "hover:border-primary/30 hover:shadow-[0_0_15px_rgba(166,236,224,0.05)]"}`}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full p-6 cursor-pointer flex items-start justify-between outline-none text-left"
            >
                <div className="pr-6 flex gap-4">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:scale-105 transition-transform shadow-[0_0_10px_rgba(166,236,224,0.1)]">
                        <FlaskConical className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold font-sans text-foreground tracking-wide mb-1 group-hover:text-primary transition-colors">{aspect.aspect_name}</h3>
                        <p className={`text-sm font-mono leading-relaxed transition-colors duration-200 ${isOpen ? "text-foreground" : "text-muted"}`}>
                            <TooltipParser text={aspect.feedback} />
                        </p>
                    </div>
                </div>
                <ChevronDown className={`w-5 h-5 text-muted shrink-0 transition-transform duration-300 mt-2 ${isOpen ? "rotate-180 text-primary" : "group-hover:text-primary"}`} />
            </button>
            <div
                className="grid transition-all duration-300 ease-in-out"
                style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0 }}
            >
                <div className="overflow-hidden">
                    <div className="px-6 pb-6 pt-2 md:ml-14">
                        <h4 className="text-xs font-mono font-bold text-muted uppercase tracking-widest mb-4">Implementation Steps</h4>
                        <ul className="space-y-4">
                            {aspect.suggestions.map((step: string, sIdx: number) => (
                                <li key={sIdx} className="flex items-start gap-3 group/item">
                                    <CheckCircle2 className="w-5 h-5 text-muted/30 mt-0.5 shrink-0 group-hover/item:text-secondary transition-colors" />
                                    <span className="text-foreground text-sm font-medium leading-relaxed font-sans mt-0.5 group-hover/item:text-white transition-colors">
                                        <TooltipParser text={step} />
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
