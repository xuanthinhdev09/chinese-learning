import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FileUploadZone } from './components/file-upload-zone';
import { ImportProgress } from './components/import-progress';
import { ValidationErrors } from './components/validation-errors';
import { useImportStore } from '../../stores/import-store';
import {
  useImportLessonsMutation,
  useImportVocabulariesMutation,
  useImportConversationsMutation,
} from './hooks/use-import-mutations';
import { useImportProgress } from './hooks/use-import-progress';
import { useJsonValidation } from './hooks/use-json-validation';
import { ValidationResult } from './hooks/use-json-validation';
import type {
  ImportLessonsResponse,
  ImportVocabulariesResponse,
  ImportConversationsResponse,
} from '../../api/import-api';
import { Header } from '../../components/layout/header/header';
import { Breadcrumbs } from '../../components/layout/breadcrumbs/breadcrumbs';
import { apiClient } from '../../lib/api-client';

interface ImportedLesson {
  id: string;
  title: string;
  description: string | null;
  order: number;
  slug: string;
  hskLevel: {
    id: string;
    level: number;
    name: string;
  };
  vocabularyCount: number;
}

interface ImportStep {
  id: number;
  titleKey: string;
  descKey?: string;
}

interface StepValidation {
  lessons: ValidationResult | null;
  vocabularies: ValidationResult | null;
  conversations: ValidationResult | null;
}

type ImportResult = ImportLessonsResponse | ImportVocabulariesResponse | ImportConversationsResponse;

// Helper to get created count from various response types
function getCreatedCount(result: ImportResult): number {
  if ('created_count' in result) return result.created_count;
  if ('conversations_imported' in result) return result.conversations_imported;
  return 0;
}

// Helper to get skipped count from various response types
function getSkippedCount(result: ImportResult): number {
  if ('skipped_count' in result) return result.skipped_count;
  if ('conversations_skipped' in result) return result.conversations_skipped;
  return 0;
}

// Helper to get mapping from response types that have it
function getMapping(result: ImportResult): Record<string, string> | null {
  if ('mapping' in result) return result.mapping;
  return null;
}

// Giá trị là key i18n — dịch lúc render (t()) để đổi ngôn ngữ giữa chừng vẫn đúng
const STEPS: ImportStep[] = [
  { id: 1, titleKey: 'import.steps.lessonsTitle', descKey: 'import.steps.lessonsDesc' },
  { id: 2, titleKey: 'import.steps.vocabulariesTitle', descKey: 'import.steps.vocabulariesDesc' },
  { id: 3, titleKey: 'import.steps.conversationsTitle', descKey: 'import.steps.conversationsDesc' },
];

export default function ImportPage() {
  const { t } = useTranslation();
  const {
    currentStep,
    lessons,
    vocabularies,
    conversations,
    isImporting,
    setLessonsFile,
    setVocabulariesFile,
    setConversationsFile,
    setCurrentStep,
  } = useImportStore();

  const [importedLessons, setImportedLessons] = useState<ImportedLesson[]>([]);
  const [loadingLessons, setLoadingLessons] = useState(false);

  const lessonsMutation = useImportLessonsMutation();
  const vocabulariesMutation = useImportVocabulariesMutation();
  const conversationsMutation = useImportConversationsMutation();

  // Fetch imported lessons after successful lesson import
  useEffect(() => {
    const fetchImportedLessons = async () => {
      if (lessons.result && lessons.result.hsk_level) {
        setLoadingLessons(true);
        try {
          const response = await apiClient.get(`/lessons?hskLevelId=${lessons.result.hsk_level}`);
          const data = await response.json();
          setImportedLessons(data.data || []);
        } catch (error) {
          console.error('Failed to fetch imported lessons:', error);
        } finally {
          setLoadingLessons(false);
        }
      }
    };

    fetchImportedLessons();
  }, [lessons.result]);

  const { progress } = useImportProgress(
    isImporting,
    !!lessons.result || !!vocabularies.result || !!conversations.result
  );

  const lessonsValidation = useJsonValidation();
  const vocabulariesValidation = useJsonValidation();
  const conversationsValidation = useJsonValidation();

  const [stepValidations, setStepValidations] = useState<StepValidation>({
    lessons: null,
    vocabularies: null,
    conversations: null,
  });

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleImportLessons = () => {
    if (lessons.file) {
      lessonsMutation.mutate(lessons.file);
    }
  };

  const handleImportVocabularies = () => {
    if (vocabularies.file) {
      vocabulariesMutation.mutate(vocabularies.file);
    }
  };

  const handleImportConversations = () => {
    if (conversations.file) {
      conversationsMutation.mutate(conversations.file);
    }
  };

  const handleFileSelect = async (stepId: number, file: File) => {
    try {
      const text = await file.text();
      let validationResult;

      if (stepId === 1) {
        validationResult = lessonsValidation.validateJson(text);
        setStepValidations((prev) => ({ ...prev, lessons: validationResult }));
      } else if (stepId === 2) {
        validationResult = vocabulariesValidation.validateJson(text);
        setStepValidations((prev) => ({
          ...prev,
          vocabularies: validationResult,
        }));
      } else if (stepId === 3) {
        validationResult = conversationsValidation.validateJson(text);
        setStepValidations((prev) => ({
          ...prev,
          conversations: validationResult,
        }));
      }

      // Only set file if validation passes
      if (validationResult?.valid) {
        if (stepId === 1) {
          setLessonsFile(file);
        } else if (stepId === 2) {
          setVocabulariesFile(file);
        } else if (stepId === 3) {
          setConversationsFile(file);
        }
      }
    } catch (error) {
      console.error('Error reading file:', error);
    }
  };

  const handleFileRemove = (stepId: number) => {
    if (stepId === 1) {
      setLessonsFile(null);
      setStepValidations((prev) => ({ ...prev, lessons: null }));
    } else if (stepId === 2) {
      setVocabulariesFile(null);
      setStepValidations((prev) => ({ ...prev, vocabularies: null }));
    } else if (stepId === 3) {
      setConversationsFile(null);
      setStepValidations((prev) => ({ ...prev, conversations: null }));
    }
  };

  const getStepStatus = (stepId: number): 'locked' | 'active' | 'completed' => {
    if (isImporting) return 'locked';
    if (stepId < currentStep) return 'completed';
    if (stepId === currentStep) return 'active';
    return 'locked';
  };

  const getCurrentFile = (stepId: number) => {
    if (stepId === 1) return lessons.file;
    if (stepId === 2) return vocabularies.file;
    if (stepId === 3) return conversations.file;
    return null;
  };

  const getCurrentResult = (stepId: number) => {
    if (stepId === 1) return lessons.result;
    if (stepId === 2) return vocabularies.result;
    if (stepId === 3) return conversations.result;
    return undefined;
  };

  const getCurrentMutation = (stepId: number) => {
    if (stepId === 1) return lessonsMutation;
    if (stepId === 2) return vocabulariesMutation;
    if (stepId === 3) return conversationsMutation;
    return null;
  };

  const getCurrentValidation = (stepId: number) => {
    if (stepId === 1) return stepValidations.lessons;
    if (stepId === 2) return stepValidations.vocabularies;
    if (stepId === 3) return stepValidations.conversations;
    return null;
  };

  return (
    <>
      <Header />
      <Breadcrumbs />
      <div className="min-h-screen bg-background-alt pt-32 pb-8 px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">{t('import.title')}</h1>

        {/* Step Indicator */}
        <StepIndicator currentStep={currentStep} />

        {/* Step Cards */}
        {STEPS.map((step) => {
          const status = getStepStatus(step.id);
          const file = getCurrentFile(step.id);
          const result = getCurrentResult(step.id);
          const mutation = getCurrentMutation(step.id);
          const validation = getCurrentValidation(step.id);

          return (
            <ImportStep
              key={step.id}
              step={{ ...step, status }}
              file={file}
              result={result}
              isActive={currentStep === step.id}
              onFileSelect={(f) => handleFileSelect(step.id, f)}
              onFileRemove={() => handleFileRemove(step.id)}
              onImport={
                step.id === 1
                  ? handleImportLessons
                  : step.id === 2
                  ? handleImportVocabularies
                  : handleImportConversations
              }
              isImporting={isImporting}
              mutationError={mutation?.error || null}
              progress={progress}
              validation={validation}
              importedLessons={step.id === 1 ? importedLessons : undefined}
              loadingLessons={loadingLessons}
            />
          );
        })}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 1 || isImporting}
            className="px-4 py-2 bg-background-alt text-muted rounded-lg hover:bg-border disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('import.previousStep')}
          </button>
          <button
            onClick={handleNext}
            disabled={currentStep === 3 || isImporting}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('import.nextStep')}
          </button>
        </div>
      </div>
    </div>
    </>
  );
}

// Step Indicator Component
interface StepIndicatorProps {
  currentStep: number;
}

function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="flex justify-center mb-8">
      <div className="flex items-center space-x-4">
        {[1, 2, 3].map((stepNum, index) => {
          const isCompleted = stepNum < currentStep;
          const isActive = stepNum === currentStep;

          return (
            <div key={stepNum} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  isCompleted
                    ? 'bg-green-500 text-white'
                    : isActive
                    ? 'bg-blue-500 text-white'
                    : 'bg-background-alt text-muted'
                }`}
              >
                {isCompleted ? '✓' : stepNum}
              </div>
              {index < 2 && (
                <div
                  className={`w-16 h-1 ${
                    stepNum < currentStep ? 'bg-green-500' : 'bg-background-alt'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Import Step Component
interface ImportStepProps {
  step: {
    id: number;
    titleKey: string;
    descKey?: string;
    status: 'locked' | 'active' | 'completed';
  };
  isActive: boolean;
  file: File | null;
  result?: ImportResult;
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
  onImport: () => void;
  isImporting: boolean;
  mutationError: Error | null;
  progress: { progress: number; created_count: number; skipped_count: number; error_count: number } | null;
  validation: ValidationResult | null;
  importedLessons?: ImportedLesson[];
  loadingLessons?: boolean;
}

function ImportStep({
  step,
  isActive,
  file,
  result,
  onFileSelect,
  onFileRemove,
  onImport,
  isImporting,
  mutationError,
  progress,
  validation,
  importedLessons = [],
  loadingLessons = false,
}: ImportStepProps) {
  const { t } = useTranslation();
  const statusColors = {
    locked: 'border-border bg-background-alt',
    active: 'border-primary bg-surface',
    completed: 'border-accent bg-accent-light',
  };

  const statusIcons = {
    locked: '🔒',
    active: '⏳',
    completed: '✅',
  };

  const isDisabled = step.status === 'locked' || isImporting;
  const canImport =
    file &&
    !result &&
    !isImporting &&
    validation?.valid !== false;
  const hasResult = result?.success;
  const isStepImporting = isImporting && isActive && !result;
  const hasValidationErrors = validation && !validation.valid;

  return (
    <div
      className={`border-2 rounded-lg p-6 mb-4 ${statusColors[step.status]} ${
        isActive ? 'shadow-md' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">
          {statusIcons[step.status]} {t('import.stepTitle', { id: step.id, title: t(step.titleKey) })}
        </h3>
        {step.status === 'locked' && !isImporting && (
          <span className="text-sm text-muted">
            {t('import.completePrevious')}
          </span>
        )}
      </div>

      {step.descKey && (
        <p className="text-sm text-muted mt-2">{t(step.descKey)}</p>
      )}

      {isActive && !hasResult && (
        <div className="mt-4">
          <FileUploadZone
            label={t(step.id === 1 ? 'import.upload.lessons' : step.id === 2 ? 'import.upload.vocabularies' : 'import.upload.conversations')}
            disabled={isDisabled}
            onFileSelect={onFileSelect}
            onFileRemove={onFileRemove}
          />
          {hasValidationErrors && (
            <ValidationErrors
              errors={validation.errors}
              onDismiss={() => onFileRemove()}
            />
          )}
          {mutationError && (
            <div className="mt-2 text-sm text-destructive">
              {t('import.errorPrefix', { message: mutationError.message })}
            </div>
          )}
          {isStepImporting && progress && (
            <ImportProgress
              progress={progress.progress || 0}
              created={progress.created_count || 0}
              skipped={progress.skipped_count || 0}
              errors={progress.error_count || 0}
              isImporting={isImporting}
            />
          )}
          {canImport && (
            <button
              onClick={onImport}
              className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              {t(step.id === 1 ? 'import.button.lessons' : step.id === 2 ? 'import.button.vocabularies' : 'import.button.conversations')}
            </button>
          )}
        </div>
      )}

      {hasResult && (
        <div className="mt-4 bg-accent-light border border-accent rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-green-600 text-2xl">✓</span>
            <h4 className="font-semibold text-accent-hover dark:text-accent">{t('import.success')}</h4>
          </div>
          <div className="text-sm text-accent-hover dark:text-accent">
            <p>
              {t('import.created', { count: getCreatedCount(result) })}
            </p>
            <p>
              {t('import.skipped', { count: getSkippedCount(result) })}
            </p>
            {result.errors && result.errors.length > 0 && (
              <p className="text-energy-dark">{t('import.errors', { count: result.errors.length })}</p>
            )}
            {getMapping(result) && (
              <button className="mt-2 text-primary-dark hover:text-primary underline">
                {t('import.downloadMapping')}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Imported Lessons Display for Step 1 */}
      {step.id === 1 && hasResult && importedLessons.length > 0 && (
        <div className="mt-4 bg-primary-light border border-primary/30 rounded-lg p-4">
          <h4 className="font-semibold text-primary-dark mb-3">
            {t('import.importedLessonsTitle')}
          </h4>
          {loadingLessons ? (
            <p className="text-sm text-primary-dark">{t('import.loadingLessons')}</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {importedLessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="bg-surface border border-primary/30 rounded p-3 text-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="font-medium text-foreground">
                        {lesson.order}. {lesson.title}
                      </div>
                      {lesson.description && (
                        <div className="text-muted text-xs mt-1">
                          {lesson.description}
                        </div>
                      )}
                      <div className="flex gap-4 mt-2 text-xs text-muted">
                        <span>HSK {lesson.hskLevel.level}</span>
                        <span>{t('import.vocabCount', { count: lesson.vocabularyCount })}</span>
                      </div>
                    </div>
                    <div className="bg-primary-light px-2 py-1 rounded text-xs font-mono text-primary-dark">
                      {lesson.slug}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
