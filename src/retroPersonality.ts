export type PersonalityTypeId = "energy" | "explorer" | "leader" | "sentimental" | "diligent" | "snack";

export interface QuizOption {
  id: string; label: string; primaryType: PersonalityTypeId; secondaryType: PersonalityTypeId;
  memoryTag: string; icon: string; score: { primary: number; secondary: number }; iconAsset: string;
}
export interface QuizQuestion { id: string; prompt: string; options: QuizOption[]; }
export interface PersonalityType {
  id: PersonalityTypeId; name: string; subtitle: string; description: string; traits: string[]; image: string; tiePriority: number;
}
export interface QuizData { title: string; subtitle: string; intro: string; questionCount: number; choicesPerQuestion: number; types: PersonalityType[]; questions: QuizQuestion[]; }
export interface QuizResult {
  type: PersonalityType; scores: Record<PersonalityTypeId, number>; primaryCounts: Record<PersonalityTypeId, number>;
  memoryTags: string[]; answeredCount: number;
}

export function calculateRetroResult(data: QuizData, answers: Record<string, string>): QuizResult | null {
  const ids: PersonalityTypeId[] = ["energy", "explorer", "leader", "sentimental", "diligent", "snack"];
  const scores = Object.fromEntries(ids.map((id) => [id, 0])) as Record<PersonalityTypeId, number>;
  const primaryCounts = Object.fromEntries(ids.map((id) => [id, 0])) as Record<PersonalityTypeId, number>;
  const selectedOptions: QuizOption[] = [];

  for (const question of data.questions) {
    const selectedId = answers[question.id];
    if (!selectedId) continue;
    const option = question.options.find((item) => item.id === selectedId);
    if (!option) continue;
    selectedOptions.push(option);
    scores[option.primaryType] += option.score.primary;
    scores[option.secondaryType] += option.score.secondary;
    primaryCounts[option.primaryType] += 1;
  }

  if (selectedOptions.length !== data.questionCount) return null;
  const lastPrimary = selectedOptions[selectedOptions.length - 1]?.primaryType;
  const winner = [...data.types].sort((a, b) => {
    const scoreDiff = scores[b.id] - scores[a.id];
    if (scoreDiff !== 0) return scoreDiff;
    const countDiff = primaryCounts[b.id] - primaryCounts[a.id];
    if (countDiff !== 0) return countDiff;
    if (a.id === lastPrimary) return -1;
    if (b.id === lastPrimary) return 1;
    return a.tiePriority - b.tiePriority;
  })[0];
  if (!winner) return null;

  const memoryTags = [...new Set(selectedOptions.map((item) => item.memoryTag))].slice(0, 4);
  return { type: winner, scores, primaryCounts, memoryTags, answeredCount: selectedOptions.length };
}
