import { useRef } from 'react';
import { ArchitectureFigure } from '../components/research/ArchitectureFigure.jsx';
import { CaseStudies } from '../components/research/CaseStudies.jsx';
import { TracksMap } from '../components/research/TracksMap.jsx';
import { PipelineFigure } from '../components/research/PipelineFigure.jsx';
import { ResearchIndex } from '../components/research/ResearchIndex.jsx';
import { Callout, DataTable, Figure, Prose, ResearchSection } from '../components/research/ResearchSection.jsx';
import { Robustness } from '../components/research/Robustness.jsx';
import { BaselinesChart, CeilingChart, ReliabilityChart, SkillDecayChart, SpreadChart } from '../components/research/SkillCharts.jsx';
import { SplitsTimeline } from '../components/research/SplitsTimeline.jsx';
import { useDashboard } from '../hooks/dashboardContext.js';
import { useSkill } from '../hooks/useSkill.js';
import { TEAM } from '../lib/constants.js';
import {
  ABSTRACT, BASELINES, DATA_ACCESS, DATA_TABLE, DIFFERENTIATION, EVAL_MODES, FEASIBILITY, GAP, HEADLINE, KEYWORDS, LIVE_VERIFICATION,
  METRICS, MODEL_TEXT, NEXT, PIPELINE_STEPS, PIPELINE_TEXT, PRODUCTS, PROBLEM, REFERENCES, RISKS, ROADMAP, SCOPE, SOLUTION, SPLITS, TECH_STACK, TITLE, USERS,
} from '../lib/content.js';

export default function Research() {
  const scroller = useRef(null);
  const { date } = useDashboard();
  const { data: skill } = useSkill(date);
  const dataRows = DATA_TABLE.map((r) => (r.group ? r : { cells: [r.v, `${r.p} [${r.r}]`, r.n] }));

  return (
    <div ref={scroller} className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-[1240px] gap-4 px-3 py-3">
        <ResearchIndex scroller={scroller} />
        <article className="min-w-0 flex-1">
          <header id="overview" className="scroll-mt-3 pb-3">
            <p className="num mb-1 text-xs uppercase tracking-wider text-blue-600">Research</p>
            <h1 className="mb-1 max-w-[860px] text-xl text-light-text">{TITLE}</h1>
            <p className="mb-2 text-sm text-light-muted">{TEAM.name} &middot; {TEAM.members.join(', ')}</p>
            <ul className="mb-2 flex list-none flex-wrap gap-1 p-0">
              {KEYWORDS.map((k) => <li key={k} className="rounded-sm border border-light-line px-1 text-xs text-light-muted">{k}</li>)}
            </ul>
            <h2 className="mb-px text-base text-light-text">Abstract</h2>
            <Prose>{ABSTRACT}</Prose>
          </header>

          <ResearchSection id="problem" number="1" title="Problem, gap and users">
            {PROBLEM.map((p) => <Prose key={p.slice(0, 20)}>{p}</Prose>)}
            <Prose label="Gap.">{GAP}</Prose>
            <DataTable caption="Users and the output that drives their decision" head={['User', 'Output that drives the decision']} rows={USERS.map((u) => ({ cells: u }))} />
          </ResearchSection>

          <ResearchSection id="solution" number="2" title="Proposed solution">
            <ol className="m-0 grid list-none gap-2 p-0 md:grid-cols-2">
              {SOLUTION.map(([t, b], n) => (
                <li key={t} className="border border-light-line p-2">
                  <p className="num mb-px text-xs text-blue-600">0{n + 1}</p>
                  <h3 className="mb-px text-base">{t}</h3>
                  <p className="text-sm text-light-muted">{b}</p>
                </li>
              ))}
            </ol>
            <Figure caption="Fig. 1. OceanEmbed end-to-end: offline training (top lane) and the daily operational pipeline (bottom lane) share one model.">
              <PipelineFigure />
            </Figure>
          </ResearchSection>

          <ResearchSection id="architecture" number="3" title="Model, data and training">
            {MODEL_TEXT.map(([k, v]) => <Prose key={k} label={`${k}.`}>{v}</Prose>)}
            <Figure caption="Fig. 2. Encoder, per-pixel satellite embedding and depth decoder.">
              <ArchitectureFigure />
            </Figure>
          </ResearchSection>

          <ResearchSection id="data" number="4" title="Data">
            <DataTable caption="Input, target and evaluation data products" head={['Variable', 'Product', 'Native resolution']} rows={dataRows} />
          </ResearchSection>

          <ResearchSection id="splits" number="5" title="Splits">
            <Prose>{SPLITS}</Prose>
            <Figure caption="Year blocks with buffer gaps. Test years include three named cyclones and the 2019 positive Indian Ocean Dipole.">
              <SplitsTimeline />
            </Figure>
          </ResearchSection>

          <ResearchSection id="evaluation" number="6" title="Evaluation modes">
            <DataTable caption="Evaluation modes" head={['Mode', 'Reference', 'What it proves']} rows={EVAL_MODES.map((e) => ({ cells: e }))} />
          </ResearchSection>

          <ResearchSection id="metrics" number="7" title="Metrics">
            <Prose label="Metrics.">{METRICS}</Prose>
            <Prose>{HEADLINE}</Prose>
            <Figure caption={'Predicted spread against error by depth, 30-day window ending on the selected date. Points on the dashed line are perfectly calibrated.'}>
              <SpreadChart skill={skill} />
            </Figure>
          </ResearchSection>

          <ResearchSection id="baselines" number="8" title="Baselines">
            <Prose label="Baselines.">{BASELINES}</Prose>
            <Figure caption="Mean RMSE against Argo in the 50–300 m thermocline band, 30-day window.">
              <BaselinesChart skill={skill} />
            </Figure>
          </ResearchSection>

          <ResearchSection id="ceiling" number="9" title="Reference ceiling">
            <Prose>The target inherits Argo-sampling error, so GLORYS itself is scored against gridded Argo. That error is the best achievable skill from this target; the model is read against it, not against zero.</Prose>
            <Figure caption="RMSE by depth: OceanEmbed against Argo, climatology, and the GLORYS versus gridded Argo ceiling.">
              <CeilingChart skill={skill} />
            </Figure>
          </ResearchSection>

          <ResearchSection id="reliability" number="10" title="Reliability diagram">
            <Prose>Central prediction intervals of nominal probability p should contain the observation with frequency p. Curves below the diagonal indicate over-confidence; above, under-confidence.</Prose>
            <Figure caption="Observed coverage of Gaussian central intervals against nominal probability, all depths pooled.">
              <ReliabilityChart skill={skill} />
            </Figure>
          </ResearchSection>

          <ResearchSection id="skill-decay" number="11" title="Skill decay with depth">
            <Prose>Skill relative to climatology is highest in the mixed layer and decays through the thermocline, where surface-to-depth inference is hardest. It is reported per level, not as a single headline number.</Prose>
            <Figure caption="Skill score 1 &#8722; RMSE / RMSE of climatology at each standard depth.">
              <SkillDecayChart skill={skill} />
            </Figure>
          </ResearchSection>

          <ResearchSection id="products" number="12" title="Decision products">
            <Prose>Derived deterministically from each profile.</Prose>
            <ul className="m-0 grid list-none gap-2 p-0 md:grid-cols-2">
              {PRODUCTS.map((p) => (
                <li key={p.id} className="border border-light-line p-2">
                  <h3 className="mb-px text-base">{p.name}</h3>
                  <p className="text-sm text-light-muted">{p.body}</p>
                </li>
              ))}
            </ul>
          </ResearchSection>

          <ResearchSection id="pipeline" number="13" title="Daily pipeline">
            <Prose label="Daily pipeline.">{PIPELINE_TEXT}</Prose>
            <Prose label="Live verification.">{LIVE_VERIFICATION}</Prose>
            <DataTable caption="Pipeline stages" head={['Stage', 'Action']} rows={PIPELINE_STEPS.map((s) => ({ cells: s }))} />
          </ResearchSection>

          <ResearchSection id="case-studies" number="14" title="Case studies">
            <Prose>Test-period events. Values are computed from the reconstruction on the analysis date shown.</Prose>
            <Figure caption="IBTrACS best tracks in the study domain: Fani (2019), Amphan (2020) and Mocha (2023).">
              <TracksMap />
            </Figure>
            <CaseStudies />
          </ResearchSection>

          <ResearchSection id="robustness" number="15" title="Robustness">
            <Prose>Channel dropout tolerates late input products. Simulated profiles teach the model to use observations without depending on them. If too many inputs are missing, climatology is served with a visible flag.</Prose>
            <Robustness skill={skill} />
          </ResearchSection>

          <ResearchSection id="feasibility" number="16" title="Feasibility, scalability and risks">
            <Callout title="Technical and economic.">{FEASIBILITY.technical}</Callout>
            <Callout title="Operational and scalable.">{FEASIBILITY.operational}</Callout>
          </ResearchSection>

          <ResearchSection id="risks" number="17" title="Key risks and mitigation">
            <DataTable caption="Key risks and mitigation" head={['Risk', 'Mitigation']} rows={RISKS.map((r) => ({ cells: r }))} />
          </ResearchSection>

          <ResearchSection id="stack" number="18" title="Technology stack">
            <DataTable caption="Technology stack" head={['Layer', 'Tools', 'Why']} rows={TECH_STACK.map((r) => ({ cells: r }))} />
          </ResearchSection>

          <ResearchSection id="roadmap" number="19" title="Differentiation and roadmap">
            <ul className="m-0 grid list-none gap-2 p-0 md:grid-cols-2">
              {DIFFERENTIATION.map(([t, b]) => (
                <li key={t} className="border border-light-line p-2">
                  <h3 className="mb-px text-base">{t}</h3>
                  <p className="text-sm text-light-muted">{b}</p>
                </li>
              ))}
            </ul>
            <Prose label="Scope.">{SCOPE}</Prose>
            <DataTable caption="Roadmap" head={['Stage', 'Milestone', 'Content']} rows={ROADMAP.map((r) => ({ cells: r }))} />
            <Prose label="Next.">{NEXT}</Prose>
          </ResearchSection>

          <ResearchSection id="access" number="20" title="Data access">
            <DataTable caption="Data access" head={['Channel', 'Content']} rows={DATA_ACCESS.map((r) => ({ cells: r }))} />
          </ResearchSection>

          <ResearchSection id="references" number="21" title="References">
            <ol className="m-0 list-none p-0 text-sm text-light-muted">
              {REFERENCES.map(([text, doi, url], n) => (
                <li key={text} className="mb-px flex gap-1">
                  <span className="num shrink-0">[{n + 1}]</span>
                  <span>{text} {url && <a href={url} target="_blank" rel="noreferrer" className="num text-blue-600 hover:underline">{doi}</a>}</span>
                </li>
              ))}
            </ol>
          </ResearchSection>
        </article>
      </div>
    </div>
  );
}
