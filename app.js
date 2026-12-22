/* ==========================================================================
   땡큐캠핑 — 프리미엄 캠핑장 통합 마케팅 초기 제안서 Interactive Logic
   ========================================================================== */

const DEFAULT_CONFIG = {
  campName: '프리미엄 캠핑장',
  campDesc: '압도적인 자연환경과 품격 있는 시설을 갖춘 프리미엄 캠핑장',
  proposalDate: '2026년 12월',
  managerInfo: '땡큐캠핑 제휴마케팅팀 · partnership@thankqcamping.com',
  sites: 60,
  rate: 100000
};

let currentConfig = { ...DEFAULT_CONFIG };
let revenueSimAPI = null;

document.addEventListener('DOMContentLoaded', () => {
  initScrollUI();
  initRevealAnimations();
  initMobileDrawer();
  initTabs();
  initDynamicDiscountSimulator();
  initSeasonFilter();
  revenueSimAPI = initRevenueSimulator();
  initPrepChecklist();
  initProposalCustomizer();
  initSummaryCopy();
  initPrintButton();
});

/* Toast helper */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

/* 1. Sticky Nav, Progress Bar & Chapter Scrollspy */
function initScrollUI() {
  const nav = document.getElementById('topNav');
  const progressBar = document.getElementById('scrollProgress');
  const rail = document.getElementById('chapterRail');
  const sections = document.querySelectorAll('section[data-chapter]');
  const navLinks = document.querySelectorAll('.nav-link[data-target]');
  const railDots = document.querySelectorAll('.rail-dot[data-target]');

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progressBar) progressBar.style.width = `${pct}%`;
    if (nav) nav.classList.toggle('scrolled', scrollTop > 40);
    if (rail) rail.classList.toggle('visible', scrollTop > 420);

    let currentId = '';
    sections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 180) {
        currentId = sec.id;
      }
    });

    if (currentId) {
      railDots.forEach((dot) => {
        dot.classList.toggle('active', dot.dataset.target === currentId);
      });
      navLinks.forEach((link) => {
        const targets = (link.dataset.target || '').split(',');
        link.classList.toggle('active', targets.includes(currentId));
      });
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* 2. Reveal on Scroll */
function initRevealAnimations() {
  const els = Array.from(document.querySelectorAll('.reveal'));

  const revealAboveFold = () => {
    const triggerY = window.innerHeight + 80;
    els.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= triggerY) {
        el.classList.add('is-visible');
      }
    });
  };

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px 80px 0px' }
  );

  els.forEach((el) => observer.observe(el));
  window.addEventListener('scroll', revealAboveFold, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(revealAboveFold, 60));
  revealAboveFold();
}

/* 3. Mobile Navigation Drawer */
function initMobileDrawer() {
  const openBtn = document.getElementById('mobileTocBtn');
  const closeBtn = document.getElementById('closeDrawerBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (!openBtn || !drawer) return;

  const close = () => drawer.classList.remove('open');

  openBtn.addEventListener('click', () => drawer.classList.add('open'));
  if (closeBtn) closeBtn.addEventListener('click', close);
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) close();
  });
  drawer.querySelectorAll('a, button').forEach((el) => {
    if (el !== closeBtn) el.addEventListener('click', close);
  });
}

/* 4. Section 3 Tabs (4 Core Solutions) */
function initTabs() {
  const tabBtns = document.querySelectorAll('[data-tab-btn]');
  const tabPanels = document.querySelectorAll('[data-tab-panel]');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tabBtn;
      tabBtns.forEach((b) => {
        const isActive = b.dataset.tabBtn === target;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      tabPanels.forEach((p) => {
        p.classList.toggle('active', p.dataset.tabPanel === target);
      });
    });
  });
}

/* 5. Dynamic Discount Simulator (Yield Management) */
function initDynamicDiscountSimulator() {
  const ddaySlider = document.getElementById('dynDday');
  const occSlider = document.getElementById('dynOcc');
  const ddayVal = document.getElementById('dynDdayVal');
  const occVal = document.getElementById('dynOccVal');
  const rateOut = document.getElementById('dynRateOut');
  const actionOut = document.getElementById('dynActionOut');
  const ruleOut = document.getElementById('dynRuleOut');
  const rows = document.querySelectorAll('#dynamicRuleTable tbody tr');

  if (!ddaySlider || !occSlider) return;

  const update = () => {
    const d = Number(ddaySlider.value);
    const occ = Number(occSlider.value);

    ddayVal.textContent = `D-${d}`;
    occVal.textContent = `${occ}%`;

    let rate = '정상가 유지';
    let action = '일반 할인 중단 (정상가 판매 및 수익성 극대화)';
    let rule = '기준: 전 기간 예약률 80% 이상 또는 목표 예약률 충족';
    let activeRow = 'row-normal';

    if (occ >= 80) {
      rate = '정상가 (할인 중단)';
      action = '예약률 80% 이상 달성 — 일반 할인 즉시 중단, 수익 극대화';
      rule = '적용 구간: 전 기간 · 예약률 80% 이상';
      activeRow = 'row-normal';
    } else if (d <= 1 && occ < 70) {
      rate = '최대 25% 할인';
      action = '잔여 사이트 한정 특가 집행 (당일/익일 공실 최소화)';
      rule = '적용 구간: D-1 · 예약률 70% 미만';
      activeRow = 'row-d1';
    } else if (d <= 3 && occ < 60) {
      rate = '15~20% 할인';
      action = '마감임박 타깃 할인 및 찜·알림 고객 발송';
      rule = '적용 구간: D-3 · 예약률 60% 미만';
      activeRow = 'row-d3';
    } else if (d <= 7 && occ < 50) {
      rate = '10~15% 할인';
      action = '땡큐캠핑 검색광고·기획전 집중 노출 및 할인 병행';
      rule = '적용 구간: D-7 · 예약률 50% 미만';
      activeRow = 'row-d7';
    } else if (d <= 14 && occ < 40) {
      rate = '10% 할인';
      action = '관심 고객(찜·최근 본 고객) 전용 쿠폰 발송';
      rule = '적용 구간: D-14 · 예약률 40% 미만';
      activeRow = 'row-d14';
    } else if (d >= 15 && occ < 20) {
      rate = '10% 할인';
      action = '얼리버드 프로모션 활성화 (조기 예약 확보)';
      rule = '적용 구간: D-30 · 예약률 20% 미만';
      activeRow = 'row-d30';
    } else {
      rate = '정상가 유지 (모니터링)';
      action = '현재 시점 기준 적정 예약률 달성 중 — 무분별한 할인 지양';
      rule = `현재 상태: D-${d} 기준 예약률 ${occ}% (할인 기준선 상회)`;
      activeRow = 'row-normal';
    }

    rateOut.textContent = rate;
    actionOut.textContent = action;
    ruleOut.textContent = rule;

    rows.forEach((r) => {
      r.style.background = r.id === activeRow ? 'var(--gold-100)' : '';
    });
  };

  ddaySlider.addEventListener('input', update);
  occSlider.addEventListener('input', update);
  update();
}

/* 6. Season Filter */
function initSeasonFilter() {
  const pills = document.querySelectorAll('[data-season-filter]');
  const cards = document.querySelectorAll('.season-card');

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const s = pill.dataset.seasonFilter;
      pills.forEach((p) => p.classList.toggle('active', p === pill));
      cards.forEach((c) => {
        c.classList.toggle('hidden-card', s !== 'all' && c.dataset.season !== s);
      });
    });
  });
}

/* 7. Interactive Revenue & RevPAS Simulator */
function initRevenueSimulator() {
  const sitesEl = document.getElementById('simSites');
  const rateEl = document.getElementById('simRate');
  const baseOccEl = document.getElementById('simBaseOcc');
  const targetOccEl = document.getElementById('simTargetOcc');
  const discEl = document.getElementById('simDiscount');
  const mktEl = document.getElementById('simMktCost');
  const presets = document.querySelectorAll('[data-sim-delta]');

  if (!sitesEl || !targetOccEl) return null;

  const formatMan = (won) => {
    const man = Math.round(won / 10000);
    if (Math.abs(man) >= 10000) {
      const eok = Math.floor(Math.abs(man) / 10000);
      const rem = Math.abs(man) % 10000;
      const sign = man < 0 ? '-' : '';
      return rem > 0 ? `${sign}${eok}억 ${rem.toLocaleString('ko-KR')}만원` : `${sign}${eok}억원`;
    }
    return `${man.toLocaleString('ko-KR')}만원`;
  };

  let latestMetrics = {};

  const update = () => {
    const sites = Number(sitesEl.value);
    const days = 30;
    const price = Number(rateEl.value) * 1000;
    const baseOcc = Number(baseOccEl.value);
    const targetOcc = Number(targetOccEl.value);
    const avgDisc = Number(discEl.value) / 100;
    const mktCost = Number(mktEl.value) * 10000;
    const varCostPerNight = 10000;

    document.getElementById('simSitesVal').textContent = `${sites}개`;
    document.getElementById('simRateVal').textContent = `${price.toLocaleString('ko-KR')}원`;
    document.getElementById('simBaseOccVal').textContent = `${baseOcc}%`;
    document.getElementById('simTargetOccVal').textContent = `${targetOcc}%`;
    document.getElementById('simDiscountVal').textContent = `${Math.round(avgDisc * 100)}%`;
    document.getElementById('simMktCostVal').textContent = `${(mktCost / 10000).toLocaleString('ko-KR')}만원`;

    const capacity = sites * days;
    const baseNights = Math.round(capacity * (baseOcc / 100));
    const targetNights = Math.round(capacity * (targetOcc / 100));
    const deltaNights = targetNights - baseNights;

    const baseRev = baseNights * price;
    const targetGrossRev = targetNights * price;
    const deltaGrossRev = deltaNights * price;

    const deltaDiscount = deltaNights > 0 ? deltaGrossRev * avgDisc : 0;
    const deltaVarCost = deltaNights > 0 ? deltaNights * varCostPerNight : 0;
    const netContrib = deltaGrossRev - deltaDiscount - mktCost - deltaVarCost;

    const targetNetRev = baseRev + Math.max(0, deltaGrossRev - deltaDiscount);
    const revpas = capacity > 0 ? Math.round(targetNetRev / capacity) : 0;
    const baseRevpas = capacity > 0 ? Math.round(baseRev / capacity) : 0;
    const deltaOcc = targetOcc - baseOcc;

    document.getElementById('outTargetRev').textContent = formatMan(targetGrossRev);
    document.getElementById('outTargetNights').textContent = `월 ${targetNights.toLocaleString('ko-KR')}박 (기존 대비 ${deltaNights >= 0 ? '+' : ''}${deltaNights.toLocaleString('ko-KR')}박)`;

    document.getElementById('outDeltaRev').textContent = `${deltaGrossRev >= 0 ? '+' : ''}${formatMan(deltaGrossRev)}`;
    document.getElementById('outDeltaSub').textContent = `예약률 ${deltaOcc >= 0 ? '+' : ''}${deltaOcc}%p 변동 (할인 전 정상가 기준)`;

    document.getElementById('outContrib').textContent = `${netContrib >= 0 ? '+' : ''}${formatMan(netContrib)}`;
    document.getElementById('outContribSub').textContent = `할인·마케팅·변동비 차감 후 순증 이익`;

    document.getElementById('outRevpas').textContent = `${revpas.toLocaleString('ko-KR')}원`;
    document.getElementById('outRevpasSub').textContent = `기존 ${baseRevpas.toLocaleString('ko-KR')}원 대비 ${revpas >= baseRevpas ? '+' : ''}${(revpas - baseRevpas).toLocaleString('ko-KR')}원/박`;

    document.getElementById('bdDiscount').textContent = `-${formatMan(deltaDiscount)}`;
    document.getElementById('bdMkt').textContent = `-${formatMan(mktCost)}`;
    document.getElementById('bdVar').textContent = `-${formatMan(deltaVarCost)}`;
    document.getElementById('bdAnnual').textContent = `${netContrib >= 0 ? '+' : ''}${formatMan(netContrib * 12)}`;

    const maxScale = Math.max(baseRev, targetGrossRev, 100000000);
    document.getElementById('barBaseFill').style.width = `${Math.min(100, (baseRev / maxScale) * 100)}%`;
    document.getElementById('barProjFill').style.width = `${Math.min(100, (targetGrossRev / maxScale) * 100)}%`;
    document.getElementById('barProfitFill').style.width = `${Math.min(100, Math.max(4, (Math.max(0, netContrib) / maxScale) * 100))}%`;

    document.getElementById('barBaseText').textContent = formatMan(baseRev);
    document.getElementById('barProjText').textContent = formatMan(targetGrossRev);
    document.getElementById('barProfitText').textContent = `${netContrib >= 0 ? '+' : ''}${formatMan(netContrib)}`;

    presets.forEach((p) => {
      p.classList.toggle('active', Number(p.dataset.simDelta) === deltaOcc);
    });

    latestMetrics = {
      sites,
      price,
      baseOcc,
      targetOcc,
      deltaOcc,
      targetGrossRevText: formatMan(targetGrossRev),
      deltaGrossRevText: `${deltaGrossRev >= 0 ? '+' : ''}${formatMan(deltaGrossRev)}`,
      netContribText: `${netContrib >= 0 ? '+' : ''}${formatMan(netContrib)}`,
      revpas
    };
  };

  [sitesEl, rateEl, baseOccEl, targetOccEl, discEl, mktEl].forEach((el) => {
    el.addEventListener('input', update);
  });

  presets.forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.simDelta);
      const base = Number(baseOccEl.value);
      targetOccEl.value = Math.min(85, base + delta);
      update();
    });
  });

  update();

  return {
    setParams(sites, rateWon) {
      if (sites) sitesEl.value = Math.max(20, Math.min(200, Math.round(sites / 5) * 5));
      if (rateWon) rateEl.value = Math.max(50, Math.min(250, Math.round(rateWon / 5000) * 5));
      update();
    },
    getMetrics() {
      return latestMetrics;
    }
  };
}

/* 8. Initial Audit Checklist */
function initPrepChecklist() {
  const items = document.querySelectorAll('.prep-item');
  const countEl = document.getElementById('prepCount');
  const barEl = document.getElementById('prepBarFill');
  if (!items.length) return;

  const updateProgress = () => {
    const checked = document.querySelectorAll('.prep-item.checked').length;
    const total = items.length;
    if (countEl) countEl.textContent = `${checked} / ${total} 확인`;
    if (barEl) barEl.style.width = `${(checked / total) * 100}%`;
  };

  items.forEach((item) => {
    item.addEventListener('click', () => {
      item.classList.toggle('checked');
      updateProgress();
    });
  });

  updateProgress();
}

/* 9. Proposal Personalizer Modal + URL Share + LocalStorage */
function initProposalCustomizer() {
  const modal = document.getElementById('customizeModal');
  const openBtns = document.querySelectorAll('[data-open-customize]');
  const closeBtn = document.getElementById('closeCustomizeBtn');
  const form = document.getElementById('customizeForm');
  const resetBtn = document.getElementById('resetCustomizeBtn');
  const shareBtn = document.getElementById('copyShareLinkBtn');

  const nameIn = document.getElementById('custCampName');
  const descIn = document.getElementById('custCampDesc');
  const dateIn = document.getElementById('custDate');
  const managerIn = document.getElementById('custManager');
  const sitesIn = document.getElementById('custSites');
  const rateIn = document.getElementById('custRate');

  const applyConfig = (cfg) => {
    currentConfig = { ...DEFAULT_CONFIG, ...cfg };
    const campName = currentConfig.campName || DEFAULT_CONFIG.campName;
    const isCustom = campName !== DEFAULT_CONFIG.campName;

    document.title = `${campName} 통합 마케팅 초기 제안서 | 땡큐캠핑`;

    const setBind = (key, text) => {
      document.querySelectorAll(`[data-bind="${key}"]`).forEach((el) => {
        el.textContent = text;
      });
    };

    setBind('campNameNav', campName);
    setBind('campNameHero', campName);
    setBind('campNameMeta', isCustom ? campName : '프리미엄 파트너 캠핑장');
    setBind('campNameInline', campName);
    setBind('campNameShort', campName);
    setBind('campNameClosing', campName);
    const descText =
      currentConfig.campDesc && currentConfig.campDesc !== DEFAULT_CONFIG.campDesc
        ? currentConfig.campDesc
        : isCustom
          ? `압도적인 자연환경과 품격 있는 시설을 갖춘 ${campName}`
          : DEFAULT_CONFIG.campDesc;

    setBind('campDescHero', descText);
    setBind('proposalDate', currentConfig.proposalDate || DEFAULT_CONFIG.proposalDate);
    setBind('managerInfo', currentConfig.managerInfo || DEFAULT_CONFIG.managerInfo);

    if (revenueSimAPI) {
      revenueSimAPI.setParams(currentConfig.sites, currentConfig.rate);
    }
  };

  const syncFormInputs = () => {
    nameIn.value = currentConfig.campName === DEFAULT_CONFIG.campName ? '' : currentConfig.campName;
    descIn.value = currentConfig.campDesc === DEFAULT_CONFIG.campDesc ? '' : currentConfig.campDesc;
    dateIn.value = currentConfig.proposalDate;
    managerIn.value = currentConfig.managerInfo;
    sitesIn.value = currentConfig.sites;
    rateIn.value = currentConfig.rate;
  };

  // Load from URL query params first, else localStorage
  const params = new URLSearchParams(window.location.search);
  if (params.has('camp') || params.has('sites') || params.has('rate')) {
    applyConfig({
      campName: params.get('camp') || DEFAULT_CONFIG.campName,
      campDesc: params.get('desc') || DEFAULT_CONFIG.campDesc,
      proposalDate: params.get('date') || DEFAULT_CONFIG.proposalDate,
      managerInfo: params.get('mgr') || DEFAULT_CONFIG.managerInfo,
      sites: Number(params.get('sites')) || DEFAULT_CONFIG.sites,
      rate: Number(params.get('rate')) || DEFAULT_CONFIG.rate
    });
  } else {
    try {
      const saved = localStorage.getItem('tq_premium_proposal_cfg');
      if (saved) applyConfig(JSON.parse(saved));
    } catch (_) {
      // Ignore storage errors
    }
  }

  const openModal = () => {
    syncFormInputs();
    modal.classList.add('open');
  };
  const closeModal = () => modal.classList.remove('open');

  openBtns.forEach((btn) => btn.addEventListener('click', openModal));
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  const readForm = () => ({
    campName: nameIn.value.trim() || DEFAULT_CONFIG.campName,
    campDesc: descIn.value.trim() || DEFAULT_CONFIG.campDesc,
    proposalDate: dateIn.value.trim() || DEFAULT_CONFIG.proposalDate,
    managerInfo: managerIn.value.trim() || DEFAULT_CONFIG.managerInfo,
    sites: Number(sitesIn.value) || DEFAULT_CONFIG.sites,
    rate: Number(rateIn.value) || DEFAULT_CONFIG.rate
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const next = readForm();
    applyConfig(next);
    try {
      localStorage.setItem('tq_premium_proposal_cfg', JSON.stringify(next));
    } catch (_) {}
    closeModal();
    showToast(`‘${next.campName}’ 맞춤 제안서로 반영되었습니다.`);
  });

  resetBtn.addEventListener('click', () => {
    applyConfig(DEFAULT_CONFIG);
    syncFormInputs();
    try {
      localStorage.removeItem('tq_premium_proposal_cfg');
    } catch (_) {}
    if (window.history.replaceState) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    showToast('기본 제안서 설정으로 복원되었습니다.');
  });

  shareBtn.addEventListener('click', async () => {
    const next = readForm();
    applyConfig(next);
    const url = new URL(window.location.href);
    url.search = '';
    if (next.campName !== DEFAULT_CONFIG.campName) url.searchParams.set('camp', next.campName);
    if (next.campDesc !== DEFAULT_CONFIG.campDesc) url.searchParams.set('desc', next.campDesc);
    if (next.proposalDate !== DEFAULT_CONFIG.proposalDate) url.searchParams.set('date', next.proposalDate);
    if (next.managerInfo !== DEFAULT_CONFIG.managerInfo) url.searchParams.set('mgr', next.managerInfo);
    url.searchParams.set('sites', String(next.sites));
    url.searchParams.set('rate', String(next.rate));

    try {
      await navigator.clipboard.writeText(url.toString());
      showToast('맞춤 제안서 공유 링크가 복사되었습니다.');
    } catch (_) {
      showToast('브라우저 보안 정책으로 자동 복사가 제한되었습니다.');
    }
  });
}

/* 10. Copy Meeting Diagnostic Summary */
function initSummaryCopy() {
  const btn = document.getElementById('copySummaryBtn');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const m = revenueSimAPI ? revenueSimAPI.getMetrics() : {};
    const checkedItems = Array.from(document.querySelectorAll('.prep-item.checked .prep-title')).map(
      (el) => `- ${el.textContent}`
    );

    const summary = [
      `[땡큐캠핑 프리미엄 마케팅 초기 제안 요약]`,
      `· 제안 대상: ${currentConfig.campName}`,
      `· 제안 일자: ${currentConfig.proposalDate}`,
      `· 시뮬레이션 조건: 사이트 ${m.sites || currentConfig.sites}개 / 평균 1박 ${(m.price || currentConfig.rate).toLocaleString('ko-KR')}원`,
      `· 목표 시나리오: 예약률 ${m.baseOcc || 35}% → ${m.targetOcc || 45}% (${m.deltaOcc >= 0 ? '+' : ''}${m.deltaOcc || 10}%p)`,
      `· 예상 임팩트: 월 매출 ${m.deltaGrossRevText || '+1,800만원'} / 월 추가 기여이익 ${m.netContribText || '+1,240만원'} / 예상 RevPAS ${(m.revpas || 44000).toLocaleString('ko-KR')}원`,
      `· 사전 확인 완료 자료 (${checkedItems.length} / 8):`,
      checkedItems.length ? checkedItems.join('\n') : '- (미팅 시 함께 점검 예정)',
      `· 담당자: ${currentConfig.managerInfo}`
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      showToast('미팅 진단 요약이 클립보드에 복사되었습니다.');
    } catch (_) {
      showToast('클립보드 복사에 실패했습니다.');
    }
  });
}

/* 11. Print / Save PDF */
function initPrintButton() {
  document.querySelectorAll('[data-print-btn]').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });
}
