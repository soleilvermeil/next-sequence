"use client";

import { useId } from "react";
import { useTranslation } from "react-i18next";
import {
  COMMUNICATIVE_APPROACHES,
  DISCOURSE_MOVES,
  INTENTIONS,
  INTERACTION_PATTERNS,
  SPEAKERS,
  blankEpisode,
  blankMove,
  mapById,
  removeById,
  type CommunicativeEpisode,
} from "@/lib/institutional";
import {
  AddEntryButton,
  EmptyNote,
  EntryCard,
  FormSelect,
  FormText,
  RadioGroup,
  useOptionList,
} from "./form";

export function CommunicativeEditor({
  value,
  onChange,
}: {
  value: CommunicativeEpisode[];
  onChange: (next: CommunicativeEpisode[]) => void;
}) {
  const { t } = useTranslation();
  const baseId = useId();
  const interactions = useOptionList("interaction", INTERACTION_PATTERNS);
  const approaches = useOptionList("approach", COMMUNICATIVE_APPROACHES);
  const speakers = useOptionList("speaker", SPEAKERS);
  const intentions = useOptionList("intention", INTENTIONS);
  const moves = useOptionList("discourseMove", DISCOURSE_MOVES);
  const placeholder = t("institutional.selectPlaceholder");
  const clearLabel = t("institutional.clearChoice");

  return (
    <div className="space-y-3">
      <p className="text-xs leading-relaxed text-slate-500">
        {t("institutional.communicative.dimensionsHint")}
      </p>
      {value.length === 0 ? (
        <EmptyNote>{t("institutional.communicative.emptyList")}</EmptyNote>
      ) : (
        <div className="space-y-2">
          {value.map((episode, index) => {
            const label = t("institutional.communicative.episodeLabel", { n: index + 1 });
            return (
              <EntryCard
                key={episode.id}
                title={label}
                removeLabel={t("institutional.removeEntry", { label })}
                onRemove={() => onChange(removeById(value, episode.id))}
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <RadioGroup
                    label={t("institutional.communicative.interactionPattern")}
                    name={`${baseId}-${episode.id}-interaction`}
                    value={episode.interactionPattern}
                    options={interactions}
                    clearLabel={clearLabel}
                    onChange={(interactionPattern) =>
                      onChange(
                        mapById(value, episode.id, (item) => ({
                          ...item,
                          interactionPattern: interactionPattern as typeof item.interactionPattern,
                        })),
                      )
                    }
                  />
                  <RadioGroup
                    label={t("institutional.communicative.communicativeApproach")}
                    name={`${baseId}-${episode.id}-approach`}
                    value={episode.communicativeApproach}
                    options={approaches}
                    clearLabel={clearLabel}
                    onChange={(communicativeApproach) =>
                      onChange(
                        mapById(value, episode.id, (item) => ({
                          ...item,
                          communicativeApproach:
                            communicativeApproach as typeof item.communicativeApproach,
                        })),
                      )
                    }
                  />
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <FormSelect
                    label={t("institutional.communicative.primarySpeakers")}
                    value={episode.primarySpeakers}
                    placeholder={placeholder}
                    options={speakers}
                    onValueChange={(primarySpeakers) =>
                      onChange(
                        mapById(value, episode.id, (item) => ({
                          ...item,
                          primarySpeakers: primarySpeakers as typeof item.primarySpeakers,
                        })),
                      )
                    }
                  />
                  <FormSelect
                    label={t("institutional.communicative.teacherIntention")}
                    value={episode.teacherIntention}
                    placeholder={placeholder}
                    options={intentions}
                    onValueChange={(teacherIntention) =>
                      onChange(
                        mapById(value, episode.id, (item) => ({
                          ...item,
                          teacherIntention: teacherIntention as typeof item.teacherIntention,
                        })),
                      )
                    }
                  />
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs font-medium text-slate-700">
                      {t("institutional.communicative.movesTitle")}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                      {t("institutional.communicative.movesHint")}
                    </p>
                  </div>
                  {episode.discourseMoves.length === 0 ? (
                    <EmptyNote>{t("institutional.communicative.emptyMoves")}</EmptyNote>
                  ) : (
                    <div className="space-y-2">
                      {episode.discourseMoves.map((move, moveIndex) => {
                        const moveLabel = t("institutional.communicative.moveLabel", {
                          n: moveIndex + 1,
                        });
                        return (
                          <EntryCard
                            key={move.id}
                            title={moveLabel}
                            removeLabel={t("institutional.removeEntry", { label: moveLabel })}
                            onRemove={() =>
                              onChange(
                                mapById(value, episode.id, (item) => ({
                                  ...item,
                                  discourseMoves: removeById(item.discourseMoves, move.id),
                                })),
                              )
                            }
                          >
                            <FormSelect
                              label={t("institutional.communicative.movesTitle")}
                              value={move.move}
                              placeholder={placeholder}
                              options={moves}
                              onValueChange={(nextMove) =>
                                onChange(
                                  mapById(value, episode.id, (item) => ({
                                    ...item,
                                    discourseMoves: mapById(item.discourseMoves, move.id, (entry) => ({
                                      ...entry,
                                      move: nextMove as typeof entry.move,
                                    })),
                                  })),
                                )
                              }
                            />
                            <FormText
                              label={t("institutional.communicative.moveNote")}
                              placeholder={t("institutional.communicative.moveNotePlaceholder")}
                              value={move.note}
                              onChange={(event) =>
                                onChange(
                                  mapById(value, episode.id, (item) => ({
                                    ...item,
                                    discourseMoves: mapById(item.discourseMoves, move.id, (entry) => ({
                                      ...entry,
                                      note: event.target.value,
                                    })),
                                  })),
                                )
                              }
                            />
                          </EntryCard>
                        );
                      })}
                    </div>
                  )}
                  <AddEntryButton
                    label={t("institutional.communicative.addMove")}
                    onClick={() =>
                      onChange(
                        mapById(value, episode.id, (item) => ({
                          ...item,
                          discourseMoves: [...item.discourseMoves, blankMove()],
                        })),
                      )
                    }
                  />
                </div>
                <FormText
                  label={t("institutional.communicative.expectedStudentContribution")}
                  placeholder={t("institutional.communicative.expectedStudentContributionPlaceholder")}
                  value={episode.expectedStudentContribution}
                  onChange={(event) =>
                    onChange(
                      mapById(value, episode.id, (item) => ({
                        ...item,
                        expectedStudentContribution: event.target.value,
                      })),
                    )
                  }
                />
              </EntryCard>
            );
          })}
        </div>
      )}
      <AddEntryButton
        label={t("institutional.communicative.addEpisode")}
        onClick={() => onChange([...value, blankEpisode()])}
      />
    </div>
  );
}
