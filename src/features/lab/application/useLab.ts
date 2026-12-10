import { useState } from 'react';
import { loadExperiment, saveExperiment } from '@/features/lab/data/storage';
import { type Experiment } from '@/features/lab/domain/experiment';

export function useLab() {
  const [initial] = useState(loadExperiment);
  const [experiment, setExperiment] = useState(initial.experiment);
  const [problem, setProblem] = useState(initial.problem);
  return {
    experiment,
    problem,
    activate: (next: Experiment) => {
      setExperiment(next);
      setProblem(!saveExperiment(next));
    },
  };
}
