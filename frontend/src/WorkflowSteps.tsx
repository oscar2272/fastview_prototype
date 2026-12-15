const steps = ["입력", "후보", "편집", "디자인", "만들기", "결과"] as const;

export function WorkflowSteps({ current }: { current: typeof steps[number] }) {
  return (
    <nav aria-label="숏폼 제작 단계" className="workflow-steps">
      <ol>
        {steps.map(step => (
          <li key={step} aria-current={step === current ? "step" : undefined}>{step}</li>
        ))}
      </ol>
    </nav>
  );
}
