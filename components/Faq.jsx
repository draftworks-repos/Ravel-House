"use client";

import { useState } from "react";
import { Plus } from "@phosphor-icons/react";
import RevealHeading from "./RevealHeading";

const questions = [
  {
    question: "What is Ravel House?",
    answer: <>Ravel House is a residential project showcase that follows one house from the open plot to the finished exterior and interior.</>,
  },
  {
    question: "How do I watch the construction film?",
    answer: <>Open the <a href="#construction">build film</a> and scroll to see the house take shape. The <a href="#process">construction index</a> takes you directly to any of the five stages.</>,
  },
  {
    question: "Can I see the house after dark?",
    answer: <>Yes. In <a href="#spaces">Spaces</a>, use the sun and moon switch to change the lighting. Your choice stays active as you move between the six views.</>,
  },
  {
    question: "Which floor plans can I explore?",
    answer: <>The <a href="#plans">floor plan explorer</a> shows the ground floor, first floor and roof. Select a level, then click the image to enlarge the rendered plan.</>,
  },
];

export default function Faq() {
  const [active, setActive] = useState(0);

  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="shell faq-grid">
        <div>
          <div className="section-marker" data-reveal><span className="marker-dot" /> 06 / FAQ</div>
          <RevealHeading id="faq-title" lines={[{ text: "A closer" }, { text: "look.", italic: true }]} />
        </div>
        <div className="faq-list">
          {questions.map(({ question, answer }, index) => {
            const expanded = active === index;
            return (
              <div className="faq-item" key={question} data-active={expanded}>
                <h3>
                  <button type="button" aria-expanded={expanded} aria-disabled={expanded} aria-controls={`faq-answer-${index}`}
                    onClick={() => setActive(index)}>
                    <span className="small-label">0{index + 1}</span>
                    <span>{question}</span>
                    <span className="faq-icon" aria-hidden="true"><Plus size={20} /></span>
                  </button>
                </h3>
                <div className="faq-answer" id={`faq-answer-${index}`} inert={!expanded}>
                  <div><p>{answer}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
