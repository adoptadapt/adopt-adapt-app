import Slider from '@react-native-community/slider';
import React, { useState } from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// ─── Color tokens ────────────────────────────────────────────────────────────
const C = {
  navy: '#1a1a2e',
  navyCard: '#16213e',
  navyBorder: '#2a2a4e',
  tan: '#d4a373',
  tanDim: '#a07850',
  green: '#7ec8a0',
  greenDim: '#4a9e72',
  cream: '#f5f0e8',
  creamDim: '#c8c0b0',
  red: '#e07878',
  redDim: '#b05050',
  muted: '#6a6a8a',
  // Activity palette
  sage: '#87b99a',
  sageDim: '#4e8a62',
  sageBg: '#87b99a18',
  orange: '#e8956d',
  orangeDim: '#b5623a',
  orangeBg: '#e8956d18',
  purple: '#9b7fc7',
  purpleDim: '#6a50a0',
  purpleBg: '#9b7fc718',
};

// ─── Data ─────────────────────────────────────────────────────────────────────
const BEHAVIORS = ['Sit', 'Stay', 'Recall', 'Place', 'Leash Walk', 'Crate', 'Greeting'];
const STRESS_SIGNALS = ['Yawning', 'Panting', 'Avoidance', 'Lip Lick', 'Whale Eye', 'Freezing', 'Shaking'];
const STEP_LABELS = ['Duration', 'Behaviors', 'Stress Signals', 'Outcomes', 'Notes'];

// ─── Activity data ────────────────────────────────────────────────────────────
interface Activity {
  icon: string;
  title: string;
  summary: string;
  howTo: string;
}

interface ActivitySet {
  label: string;
  eyebrow: string;
  color: string;
  dimColor: string;
  bgColor: string;
  activities: Activity[];
}

const ACTIVITY_SETS: Record<'Push' | 'Stick' | 'Drop', ActivitySet> = {
  Push: {
    label: 'Push Day Activities',
    eyebrow: 'Ready to level up',
    color: C.sage,
    dimColor: C.sageDim,
    bgColor: C.sageBg,
    activities: [
      {
        icon: '🔀',
        title: 'New Variable',
        summary: 'Add one unpracticed distraction to a known behavior.',
        howTo:
          'Choose a behavior your dog has on solid stimulus control. Add a single new element — a nearby distraction, a handler wearing a hat, or a different family member giving the cue. Keep criteria the same; only the variable changes. Mark and reinforce at your usual rate. If success rate dips below 70%, remove the variable and rebuild.',
      },
      {
        icon: '🔗',
        title: 'Behavior Chain',
        summary: 'Link two known behaviors into one cued sequence.',
        howTo:
          'Pick two behaviors your dog knows independently — e.g. Sit then Down. Cue the first, mark but withhold the treat, immediately cue the second, then mark and deliver a jackpot. Practice 3–5 chains per session. Once fluent, cue only the first behavior and let the chain run on its own.',
      },
      {
        icon: '📍',
        title: 'New Environment',
        summary: 'Practice a mastered skill somewhere completely new.',
        howTo:
          'Head to a low-distraction outdoor spot — a quiet parking lot, a friend\'s yard, or a park bench away from foot traffic. Start with easy reps to let your dog acclimate, then work up to your usual criteria. Bring high-value reinforcers since the environment itself is already raising the challenge. End on a strong rep.',
      },
      {
        icon: '📈',
        title: 'Raise Criteria',
        summary: 'Increase duration, distance, or distraction by 10–20%.',
        howTo:
          'Pick one of the 3 Ds — duration, distance, or distraction — and increase it for a single behavior only. If your dog holds a Sit-Stay for 10 seconds reliably, try 12. Keep all other variables identical. If success rate drops below 70%, scale back slightly and rebuild before pushing again.',
      },
    ],
  },
  Stick: {
    label: 'Stick Day Activities',
    eyebrow: 'Build consistency',
    color: C.orange,
    dimColor: C.orangeDim,
    bgColor: C.orangeBg,
    activities: [
      {
        icon: '🧩',
        title: 'Brain Games & Puzzles',
        summary: 'Puzzle feeders and snuffle mats for solo mental work.',
        howTo:
          'Fill a puzzle feeder, snuffle mat, or Nina Ottosson toy with your dog\'s meal or high-value treats. Let them work it independently — no coaching needed. This counts as meaningful cognitive work without requiring handler cuing, and is ideal for rest days between active training sessions.',
      },
      {
        icon: '✋',
        title: 'Which Hand Game',
        summary: 'A nose-targeting game that sharpens focus and impulse control.',
        howTo:
          'Place a treat in one closed fist. Present both fists to your dog and wait. The instant they sniff, paw, or nose-touch the correct hand, open it and deliver. If they choose wrong, keep it closed — no verbal correction needed. Do 10–15 reps. Simple, low-pressure, and mentally tiring in a good way.',
      },
      {
        icon: '✅',
        title: 'Short Win Session',
        summary: 'A 5-minute run of fluent behaviors to build confidence.',
        howTo:
          'Run 5 minutes of high-fluency behaviors your dog knows cold — Sit, hand target, eye contact. Use high-value reinforcers and a high rate of reinforcement (mark every 3–5 seconds). The goal is to end on a winning streak that builds your dog\'s enthusiasm and confidence going into the next training session.',
      },
      {
        icon: '🚪',
        title: 'New Room',
        summary: 'Practice known behaviors in a different room of the house.',
        howTo:
          'Take 2–3 well-known behaviors into a room you don\'t usually train in — the bathroom, garage, or guest room. Novel spaces create mild generalization challenges without raising the actual criteria. Keep sessions short (5 min) and reinforcement rate high so the experience stays positive.',
      },
    ],
  },
  Drop: {
    label: 'Drop Day Activities',
    eyebrow: 'Rest & decompress',
    color: C.purple,
    dimColor: C.purpleDim,
    bgColor: C.purpleBg,
    activities: [
      {
        icon: '👃',
        title: 'Sniffari Walk',
        summary: 'Dog-led walk — all sniffing, no agenda.',
        howTo:
          'Bring a long line (15–30 ft) and let your dog lead entirely. No destination, no commands, no check-ins required. Follow your dog\'s nose and allow them to investigate every blade of grass, fence post, and fire hydrant they choose. Aim for 20–30 minutes. Sniffing is cognitively tiring in the best possible way and reliably lowers arousal.',
      },
      {
        icon: '🌿',
        title: 'Decompression Walk',
        summary: 'Quiet, low-stimulation walk at your dog\'s own pace.',
        howTo:
          'Find a quiet, low-traffic route — a neighborhood street in the early morning, a calm trail, or a park before peak hours. Walk at your dog\'s pace with minimal handler input. No sit-at-curbs, no practicing anything. This is pure decompression time — no agenda needed. Even 15 minutes makes a meaningful difference after a stressful session.',
      },
      {
        icon: '🍖',
        title: 'Food Enrichment',
        summary: 'Lick mats, Kongs, or scatter feeding for calm engagement.',
        howTo:
          'Choose one: (1) Lick mat — smear with peanut butter, plain yogurt, or wet food and freeze for 20+ minutes of sustained licking. (2) Kong — stuff with kibble and peanut butter, freeze overnight. (3) Scatter feed — spread your dog\'s meal across a snuffle mat or backyard grass. All three engage the nose, promote calm, and require zero handler involvement.',
      },
      {
        icon: '🔍',
        title: 'Hide & Seek Kibble',
        summary: 'Low-pressure sniff hunt using your dog\'s daily meal.',
        howTo:
          'While your dog waits in another room or behind a baby gate, hide small piles of kibble around the house — under a towel, behind chair legs, inside a shoe. Let them in and encourage them to "find it." No formal cues needed. This taps directly into natural foraging behavior and is mentally exhausting in the most rewarding way.',
      },
    ],
  },
};

// ─── Types ────────────────────────────────────────────────────────────────────
type StepNum = 1 | 2 | 3 | 4 | 5;
type Step = StepNum | 'results';

interface Recommendation {
  label: 'Push' | 'Stick' | 'Drop';
  arrow: string;
  color: string;
  dimColor: string;
  description: string;
}

// ─── Score logic ──────────────────────────────────────────────────────────────
/**
 * stability = successRate × (1 − stressRatio × 0.5)
 *   successRate : successes / (successes + failures), defaults to 0.5 with no trials
 *   stressRatio : stressCount / 7, each signal shaves up to 50% off the score
 */
function calcStability(successes: number, failures: number, stressCount: number): number {
  const total = successes + failures;
  const successRate = total === 0 ? 0.5 : successes / total;
  const stressRatio = stressCount / STRESS_SIGNALS.length;
  const raw = successRate * (1 - stressRatio * 0.5);
  return Math.min(1, Math.max(0, parseFloat(raw.toFixed(2))));
}

function getRecommendation(successes: number, failures: number, stability: number): Recommendation {
  if (successes >= 5 && stability >= 0.7) {
    return {
      label: 'Push',
      arrow: '↑',
      color: C.green,
      dimColor: C.greenDim,
      description: 'Your dog is ready — increase difficulty in the next session.',
    };
  }
  if (failures >= 2 || stability < 0.4) {
    return {
      label: 'Drop',
      arrow: '↓',
      color: C.red,
      dimColor: C.redDim,
      description: 'Set your dog up for more success — decrease difficulty.',
    };
  }
  return {
    label: 'Stick',
    arrow: '→',
    color: C.tan,
    dimColor: C.tanDim,
    description: 'Keep building consistency at the current difficulty.',
  };
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function DailyLogScreen() {
  const [step, setStep] = useState<Step>(1);
  const [duration, setDuration] = useState(15);
  const [behaviors, setBehaviors] = useState<string[]>([]);
  const [stressSignals, setStressSignals] = useState<string[]>([]);
  const [successes, setSuccesses] = useState(0);
  const [failures, setFailures] = useState(0);
  const [notes, setNotes] = useState('');
  const [expandedActivity, setExpandedActivity] = useState<string | null>(null);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const toggle = (item: string, list: string[], setList: (l: string[]) => void) =>
    setList(list.includes(item) ? list.filter(i => i !== item) : [...list, item]);

  const goNext = () =>
    step === 5 ? setStep('results') : setStep((step as number) + 1 as StepNum);

  const goBack = () =>
    step === 'results' ? setStep(5) : setStep(Math.max(1, (step as number) - 1) as StepNum);

  const reset = () => {
    setStep(1);
    setDuration(15);
    setBehaviors([]);
    setStressSignals([]);
    setSuccesses(0);
    setFailures(0);
    setNotes('');
  };

  const stability = calcStability(successes, failures, stressSignals.length);
  const rec = getRecommendation(successes, failures, stability);

  // ── Sub-renderers ──────────────────────────────────────────────────────────
  const StepIndicator = () => (
    <View style={s.stepRow}>
      {[1, 2, 3, 4, 5].map((n, i) => {
        const done = step === 'results' || (typeof step === 'number' && n < step);
        const active = step === n;
        return (
          <React.Fragment key={n}>
            <View style={[s.dot, active && s.dotActive, done && s.dotDone]} />
            {i < 4 && <View style={[s.dotLine, done && s.dotLineDone]} />}
          </React.Fragment>
        );
      })}
    </View>
  );

  const Chips = ({
    items,
    selected,
    onToggle,
    activeColor = C.tan,
  }: {
    items: string[];
    selected: string[];
    onToggle: (item: string) => void;
    activeColor?: string;
  }) => (
    <View style={s.chipGrid}>
      {items.map(item => {
        const isSelected = selected.includes(item);
        return (
          <TouchableOpacity
            key={item}
            style={[s.chip, isSelected && { backgroundColor: activeColor, borderColor: activeColor }]}
            onPress={() => onToggle(item)}
            activeOpacity={0.75}
          >
            <Text style={[s.chipText, isSelected && s.chipTextSelected]}>{item}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const Counter = ({
    label,
    value,
    onChange,
    color,
  }: {
    label: string;
    value: number;
    onChange: (v: number) => void;
    color: string;
  }) => (
    <View style={s.counterCard}>
      <Text style={[s.counterLabel, { color }]}>{label}</Text>
      <Text style={[s.counterValue, { color }]}>{value}</Text>
      <View style={s.counterBtns}>
        <TouchableOpacity
          style={[s.counterBtn, { borderColor: color }]}
          onPress={() => onChange(Math.max(0, value - 1))}
          activeOpacity={0.7}
        >
          <Text style={[s.counterBtnText, { color }]}>−</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.counterBtn, { borderColor: color, backgroundColor: color + '22' }]}
          onPress={() => onChange(value + 1)}
          activeOpacity={0.7}
        >
          <Text style={[s.counterBtnText, { color }]}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // ── Step views ─────────────────────────────────────────────────────────────
  const Step1 = () => (
    <View style={s.card}>
      <Text style={s.stepTitle}>Session Duration</Text>
      <Text style={s.stepSub}>How long was today's training session?</Text>
      <View style={s.durationBadge}>
        <Text style={s.durationNum}>{duration}</Text>
        <Text style={s.durationUnit}>min</Text>
      </View>
      <Slider
        style={s.slider}
        minimumValue={5}
        maximumValue={30}
        step={1}
        value={duration}
        onValueChange={v => setDuration(Math.round(v))}
        minimumTrackTintColor={C.tan}
        maximumTrackTintColor={C.navyBorder}
        thumbTintColor={C.tan}
      />
      <View style={s.sliderLabels}>
        <Text style={s.sliderLabel}>5 min</Text>
        <Text style={s.sliderLabel}>30 min</Text>
      </View>
    </View>
  );

  const Step2 = () => (
    <View style={s.card}>
      <Text style={s.stepTitle}>Behaviors Practiced</Text>
      <Text style={s.stepSub}>Select all skills you worked on today.</Text>
      <Chips
        items={BEHAVIORS}
        selected={behaviors}
        onToggle={item => toggle(item, behaviors, setBehaviors)}
        activeColor={C.tan}
      />
      {behaviors.length > 0 && (
        <Text style={s.selectionCount}>{behaviors.length} selected</Text>
      )}
    </View>
  );

  const Step3 = () => (
    <View style={s.card}>
      <Text style={s.stepTitle}>Stress Signals</Text>
      <Text style={s.stepSub}>Did you observe any of these during the session?</Text>
      <Chips
        items={STRESS_SIGNALS}
        selected={stressSignals}
        onToggle={item => toggle(item, stressSignals, setStressSignals)}
        activeColor={C.red}
      />
      {stressSignals.length > 0 && (
        <Text style={[s.selectionCount, { color: C.red }]}>
          {stressSignals.length} signal{stressSignals.length !== 1 ? 's' : ''} noted
        </Text>
      )}
    </View>
  );

  const Step4 = () => (
    <View style={s.card}>
      <Text style={s.stepTitle}>Session Outcomes</Text>
      <Text style={s.stepSub}>
        Count each successful and unsuccessful repetition.
      </Text>
      <View style={s.countersRow}>
        <Counter label="Successes" value={successes} onChange={setSuccesses} color={C.green} />
        <Counter label="Failures" value={failures} onChange={setFailures} color={C.red} />
      </View>
    </View>
  );

  const Step5 = () => (
    <View style={s.card}>
      <Text style={s.stepTitle}>Session Notes</Text>
      <Text style={s.stepSub}>Any observations, breakthroughs, or things to remember?</Text>
      <TextInput
        style={s.notesInput}
        value={notes}
        onChangeText={setNotes}
        placeholder="e.g. Great focus today, struggled with Recall near the gate..."
        placeholderTextColor={C.muted}
        multiline
        numberOfLines={7}
        textAlignVertical="top"
      />
    </View>
  );

  const Results = () => {
    const pct = Math.round(stability * 100);
    const barColor =
      stability >= 0.7 ? C.green : stability >= 0.4 ? C.tan : C.red;

    return (
      <ScrollView
        contentContainerStyle={s.resultsScroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={s.resultsTitle}>Session Summary</Text>

        {/* Stability card */}
        <View style={s.stabilityCard}>
          <Text style={s.stabilityCardLabel}>Stability Score</Text>
          <View style={s.stabilityScoreRow}>
            <Text style={[s.stabilityPct, { color: barColor }]}>{pct}</Text>
            <Text style={s.stabilityPctMax}> / 100</Text>
          </View>
          <View style={s.barTrack}>
            <View style={[s.barFill, { width: `${pct}%`, backgroundColor: barColor }]} />
          </View>
          <Text style={s.stabilityFormula}>
            Based on {successes + failures} trial{successes + failures !== 1 ? 's' : ''} &amp;{' '}
            {stressSignals.length} stress signal{stressSignals.length !== 1 ? 's' : ''}
          </Text>
        </View>

        {/* Recommendation card */}
        <View style={[s.recCard, { borderColor: rec.color }]}>
          <Text style={s.recCardEyebrow}>Recommendation</Text>
          <View style={s.recLabelRow}>
            <Text style={[s.recArrow, { color: rec.color }]}>{rec.arrow}</Text>
            <Text style={[s.recLabel, { color: rec.color }]}>{rec.label}</Text>
          </View>
          <Text style={s.recDesc}>{rec.description}</Text>
        </View>

        {/* Stat grid */}
        <View style={s.statGrid}>
          {[
            { label: 'Duration', value: `${duration}m`, color: C.cream },
            { label: 'Successes', value: successes, color: C.green },
            { label: 'Failures', value: failures, color: C.red },
            { label: 'Stress Signals', value: stressSignals.length, color: C.tan },
          ].map(({ label, value, color }) => (
            <View key={label} style={s.statCard}>
              <Text style={[s.statValue, { color }]}>{value}</Text>
              <Text style={s.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Behaviors practiced */}
        {behaviors.length > 0 && (
          <View style={s.summarySection}>
            <Text style={s.summarySectionTitle}>Behaviors Practiced</Text>
            <View style={s.chipGrid}>
              {behaviors.map(b => (
                <View key={b} style={[s.chip, { backgroundColor: C.tan + '22', borderColor: C.tan }]}>
                  <Text style={[s.chipText, { color: C.tan }]}>{b}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Stress signals observed */}
        {stressSignals.length > 0 && (
          <View style={s.summarySection}>
            <Text style={s.summarySectionTitle}>Stress Signals Noted</Text>
            <View style={s.chipGrid}>
              {stressSignals.map(sig => (
                <View key={sig} style={[s.chip, { backgroundColor: C.red + '22', borderColor: C.red }]}>
                  <Text style={[s.chipText, { color: C.red }]}>{sig}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Notes */}
        {notes.trim().length > 0 && (
          <View style={s.summarySection}>
            <Text style={s.summarySectionTitle}>Notes</Text>
            <Text style={s.notesReadonly}>{notes}</Text>
          </View>
        )}

        {/* Activity recommendations */}
        {(() => {
          const set = ACTIVITY_SETS[rec.label];
          return (
            <View style={[s.activitySection, { borderColor: set.color + '40' }]}>
              <View style={s.activitySectionHeader}>
                <Text style={[s.activityEyebrow, { color: set.dimColor }]}>
                  {set.eyebrow.toUpperCase()}
                </Text>
                <Text style={[s.activitySectionTitle, { color: set.color }]}>
                  {set.label}
                </Text>
              </View>
              {set.activities.map((activity) => {
                const key = activity.title;
                const isExpanded = expandedActivity === key;
                return (
                  <TouchableOpacity
                    key={key}
                    style={[
                      s.activityCard,
                      { borderColor: isExpanded ? set.color : C.navyBorder },
                      isExpanded && { backgroundColor: set.bgColor },
                    ]}
                    onPress={() => setExpandedActivity(isExpanded ? null : key)}
                    activeOpacity={0.8}
                  >
                    <View style={s.activityCardTop}>
                      <Text style={s.activityIcon}>{activity.icon}</Text>
                      <View style={s.activityCardText}>
                        <Text style={[s.activityTitle, isExpanded && { color: set.color }]}>
                          {activity.title}
                        </Text>
                        <Text style={s.activitySummary}>{activity.summary}</Text>
                      </View>
                      <Text style={[s.activityChevron, { color: isExpanded ? set.color : C.muted }]}>
                        {isExpanded ? '▲' : '▼'}
                      </Text>
                    </View>
                    {isExpanded && (
                      <View style={[s.activityHowTo, { borderTopColor: set.color + '30' }]}>
                        <Text style={[s.activityHowToLabel, { color: set.dimColor }]}>
                          HOW TO
                        </Text>
                        <Text style={s.activityHowToText}>{activity.howTo}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })()}

        <TouchableOpacity style={s.newSessionBtn} onPress={reset} activeOpacity={0.8}>
          <Text style={s.newSessionBtnText}>Start New Session</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  // ── Main render ────────────────────────────────────────────────────────────
  const isResults = step === 'results';

  return (
    <SafeAreaView style={s.root}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.headerBrand}>
          <Image
            source={require('../../assets/logo.png')}
            style={s.headerLogo}
          />
          <Text style={s.headerTitle}>Adopt &amp; Adapt</Text>
        </View>
        {!isResults && (
          <>
            <Text style={s.headerSub}>
              Step {step} of 5 — {STEP_LABELS[(step as number) - 1]}
            </Text>
            <StepIndicator />
          </>
        )}
      </View>

      {/* Body */}
      {isResults ? (
        <Results />
      ) : (
        <ScrollView
          contentContainerStyle={s.bodyScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 1 && <Step1 />}
          {step === 2 && <Step2 />}
          {step === 3 && <Step3 />}
          {step === 4 && <Step4 />}
          {step === 5 && <Step5 />}
        </ScrollView>
      )}

      {/* Footer nav (hidden on results) */}
      {!isResults && (
        <View style={s.footer}>
          <TouchableOpacity
            style={[s.btnBack, step === 1 && s.btnDisabled]}
            onPress={goBack}
            disabled={step === 1}
            activeOpacity={0.7}
          >
            <Text style={[s.btnBackText, step === 1 && s.btnDisabledText]}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.btnNext} onPress={goNext} activeOpacity={0.8}>
            <Text style={s.btnNextText}>{step === 5 ? 'See Results' : 'Next'}</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.navy,
  },

  // Header
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.navyBorder,
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 2,
  },
  headerLogo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: C.cream,
    letterSpacing: 0.3,
  },
  headerSub: {
    fontSize: 13,
    color: C.muted,
    marginTop: 4,
    marginBottom: 14,
  },

  // Step indicator
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: C.navyBorder,
    borderWidth: 1.5,
    borderColor: C.muted,
  },
  dotActive: {
    backgroundColor: C.tan,
    borderColor: C.tan,
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  dotDone: {
    backgroundColor: C.green,
    borderColor: C.green,
  },
  dotLine: {
    flex: 1,
    height: 2,
    backgroundColor: C.navyBorder,
    marginHorizontal: 4,
  },
  dotLineDone: {
    backgroundColor: C.green,
  },

  // Body
  bodyScroll: {
    flexGrow: 1,
    padding: 20,
  },

  // Card
  card: {
    backgroundColor: C.navyCard,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: C.navyBorder,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: C.cream,
    marginBottom: 6,
  },
  stepSub: {
    fontSize: 14,
    color: C.muted,
    lineHeight: 20,
    marginBottom: 28,
  },

  // Step 1 – Slider
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 16,
  },
  durationNum: {
    fontSize: 72,
    fontWeight: '800',
    color: C.tan,
    lineHeight: 80,
  },
  durationUnit: {
    fontSize: 22,
    fontWeight: '600',
    color: C.tanDim,
    marginLeft: 6,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sliderLabel: {
    fontSize: 12,
    color: C.muted,
  },

  // Chips
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: C.navyBorder,
    backgroundColor: 'transparent',
  },
  chipText: {
    fontSize: 14,
    color: C.creamDim,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: C.navy,
    fontWeight: '600',
  },
  selectionCount: {
    fontSize: 13,
    color: C.tan,
    marginTop: 16,
    fontWeight: '500',
  },

  // Step 4 – Counters
  countersRow: {
    flexDirection: 'row',
    gap: 16,
  },
  counterCard: {
    flex: 1,
    backgroundColor: C.navy,
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.navyBorder,
  },
  counterLabel: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  counterValue: {
    fontSize: 52,
    fontWeight: '800',
    lineHeight: 58,
    marginBottom: 16,
  },
  counterBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  counterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 26,
  },

  // Step 5 – Notes
  notesInput: {
    backgroundColor: C.navy,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.navyBorder,
    color: C.cream,
    fontSize: 15,
    lineHeight: 22,
    padding: 16,
    minHeight: 160,
  },

  // Footer
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: C.navyBorder,
  },
  btnBack: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.navyBorder,
    alignItems: 'center',
  },
  btnBackText: {
    fontSize: 16,
    fontWeight: '600',
    color: C.creamDim,
  },
  btnDisabled: {
    opacity: 0.3,
  },
  btnDisabledText: {
    color: C.muted,
  },
  btnNext: {
    flex: 2,
    paddingVertical: 15,
    borderRadius: 12,
    backgroundColor: C.tan,
    alignItems: 'center',
  },
  btnNextText: {
    fontSize: 16,
    fontWeight: '700',
    color: C.navy,
  },

  // Results
  resultsScroll: {
    padding: 20,
    paddingBottom: 48,
    gap: 16,
  },
  resultsTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: C.cream,
    marginBottom: 4,
  },

  // Stability card
  stabilityCard: {
    backgroundColor: C.navyCard,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: C.navyBorder,
  },
  stabilityCardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: C.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  stabilityScoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  stabilityPct: {
    fontSize: 56,
    fontWeight: '800',
    lineHeight: 62,
  },
  stabilityPctMax: {
    fontSize: 20,
    fontWeight: '500',
    color: C.muted,
  },
  barTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: C.navyBorder,
    overflow: 'hidden',
    marginBottom: 10,
  },
  barFill: {
    height: '100%',
    borderRadius: 5,
  },
  stabilityFormula: {
    fontSize: 12,
    color: C.muted,
  },

  // Recommendation card
  recCard: {
    backgroundColor: C.navyCard,
    borderRadius: 16,
    padding: 24,
    borderWidth: 2,
  },
  recCardEyebrow: {
    fontSize: 12,
    fontWeight: '600',
    color: C.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  recLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  recArrow: {
    fontSize: 30,
    fontWeight: '800',
  },
  recLabel: {
    fontSize: 34,
    fontWeight: '800',
  },
  recDesc: {
    fontSize: 14,
    color: C.creamDim,
    lineHeight: 21,
  },

  // Stat grid
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '44%',
    backgroundColor: C.navyCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: C.navyBorder,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: C.cream,
  },
  statLabel: {
    fontSize: 12,
    color: C.muted,
    marginTop: 4,
    textAlign: 'center',
  },

  // Summary sections
  summarySection: {
    backgroundColor: C.navyCard,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: C.navyBorder,
    gap: 12,
  },
  summarySectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: C.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  notesReadonly: {
    fontSize: 15,
    color: C.creamDim,
    lineHeight: 23,
  },

  // New session button
  newSessionBtn: {
    backgroundColor: C.tan,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  newSessionBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: C.navy,
  },

  // Activity recommendations
  activitySection: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  activitySectionHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    backgroundColor: C.navyCard,
  },
  activityEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  activitySectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  activityCard: {
    backgroundColor: C.navyCard,
    borderTopWidth: 1,
    borderTopColor: C.navyBorder,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
  },
  activityCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
  },
  activityIcon: {
    fontSize: 26,
    width: 36,
    textAlign: 'center',
  },
  activityCardText: {
    flex: 1,
    gap: 3,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: C.cream,
  },
  activitySummary: {
    fontSize: 13,
    color: C.muted,
    lineHeight: 18,
  },
  activityChevron: {
    fontSize: 10,
    paddingLeft: 4,
  },
  activityHowTo: {
    borderTopWidth: 1,
    marginHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 18,
    gap: 8,
  },
  activityHowToLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  activityHowToText: {
    fontSize: 14,
    color: C.creamDim,
    lineHeight: 22,
  },
});
