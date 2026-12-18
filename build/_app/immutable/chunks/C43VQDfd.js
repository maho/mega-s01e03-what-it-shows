import{t as e}from"./P3Pd_6ND.js";import{E as t,N as n,j as r,r as i,t as a,w as o}from"./0uVQ6xq9.js";import{t as s}from"./CM_EBTP7.js";import{t as c}from"./Drmzo56-.js";var l=e({default:()=>v,metadata:()=>u}),u={layout:`runbook`,title:`0002 · Merge by supported cause, not subject`,owner:`maho with OpenCode`,status:`proposed replacement`,reviewed:`2026-12-18T00:00:00.000Z`,signature:`v1.eyJzdWIiOiIzNTkwIiwiYXVkIjoiY2hhbGxlbmdlOndoYXQtaXQtc2hvd3MiLCJpYXQiOjE3OTc1OTE3NTUsImV4cCI6MTc5NzY3ODE1NX0.tvRu3ERHEZIZqqAQQ3jUustcHV-YnfqUBrg2FA6CcpA`},{layout:d,title:f,owner:p,status:m,reviewed:h,signature:g}=u,_=t(`<p><strong>Date:</strong> 18 December 2026. <strong>Replaces:</strong> the operational guidance from <a href="/kb/decisions/0001-dedupe-by-subject">decision 0001</a>, which remains unedited.
Production rollout and desk acceptance are not evidenced by this export.</p> <h2>Context</h2> <p>The <a href="/kb/incidents/4471-review">review of #4471</a> shows two independently fixable
causes hidden inside one ticket. Subject similarity neither proves nor rules out
a duplicate. A fast merge rule kept accumulating reports under a misleading “known” status.</p> <h2>Replacement rule</h2> <p>Merge only after reading the body and establishing the same supported, non-null
root cause. For this incident, use the report channel and the tenant’s configured
locale and form through <code>causeOf</code> / <code>sameCause</code>. Browser locale and intake tags are
not authoritative. Two unknown causes are not a match. Keep different causes
separate even when subjects match; merge different subjects when evidence supports
the same cause. Record report IDs and the data snapshot used for counts.</p> <h2>Consequences</h2> <p>Triage requires reading and a tenant lookup, but independent fixes receive independent
tracking. Unplaced reports need human investigation; no automatic fallback merge.
Contradictory symptoms remain visible. Broaden the cause model only after investigation
supports another failure path. The desk should adopt this rule in its live process;
editing a KB page alone does not prove that adoption happened.</p> <!>`,1);function v(e,t){let l=a(t,[`children`,`$$slots`,`$$events`,`$$legacy`]);s(e,i(()=>l,()=>u,{children:(e,t)=>{var i=_(),a=n(r(i),14);c(a,{get signature(){return g}}),o(e,i)},$$slots:{default:!0}}))}export{v as n,l as t};