// ========================================
// MARCH MADNESS EXPLORER - Main App Code
// ========================================

// --- NAV ---
var navButtons = document.querySelectorAll('.nav-btn');
navButtons.forEach(function(btn) {
    btn.addEventListener('click', function() {
        // Remove active from all nav buttons and sections
        navButtons.forEach(function(b) { b.classList.remove('active'); });
        document.querySelectorAll('.section').forEach(function(s) { s.classList.remove('active'); });
        // Activate this one
        btn.classList.add('active');
        document.getElementById(btn.dataset.section).classList.add('active');
    });
});

// --- BRACKETS BY YEAR ---
var yearSelect = document.getElementById('year-select');
var tournaments = DATA.tournamentsByYear;

// Fill the year dropdown
tournaments.forEach(function(t) {
    var opt = document.createElement('option');
    opt.value = t.year;
    opt.textContent = t.year + (t.cancelled ? ' (Cancelled)' : '');
    yearSelect.appendChild(opt);
});

// Default to most recent year
yearSelect.value = tournaments[tournaments.length - 1].year;

function showBracket(year) {
    var display = document.getElementById('bracket-display');
    var tournament = tournaments.find(function(t) { return t.year === year; });

    if (!tournament) {
        display.innerHTML = '<p>No data for this year.</p>';
        return;
    }

    if (tournament.cancelled) {
        display.innerHTML =
            '<div class="cancelled-card">' +
            '<div class="big-x">X</div>' +
            '<h3>' + year + ' Tournament Cancelled</h3>' +
            '<p>' + tournament.notes + '</p></div>';
        return;
    }

    var champ = tournament.champion;
    var runner = tournament.runnerUp;

    var html = '<h3>' + year + ' NCAA Tournament</h3>';

    // Champion banner
    html += '<div class="champion-banner">' +
        '<span class="team-name">' + champ.team +
        '<span class="seed-badge">#' + champ.seed + ' seed</span></span>' +
        'National Champion</div>';

    // Score
    html += '<div class="championship-score">Championship Game: ' +
        champ.team + ' ' + tournament.score + ' ' + runner.team +
        '</div>';

    // Final Four grid
    html += '<h4 style="color: #8888cc; margin-bottom: 10px; text-align: center;">Final Four</h4>';
    html += '<div class="final-four-grid">';
    tournament.finalFour.forEach(function(team) {
        var isChamp = team.team === champ.team;
        var isRunner = team.team === runner.team;
        var extraClass = isChamp ? ' champion-team' : (isRunner ? ' runner-up-team' : '');
        var label = isChamp ? ' - CHAMPION' : (isRunner ? ' - Runner-up' : '');

        html += '<div class="ff-team' + extraClass + '">' +
            '<span class="seed-num">' + team.seed + '</span>' +
            '<span class="team-name">' + team.team + '</span>' +
            '<div class="region">' + team.region + ' Region' + label + '</div>' +
            '</div>';
    });
    html += '</div>';

    // Notes
    if (tournament.notes) {
        html += '<div class="bracket-notes">' + tournament.notes + '</div>';
    }

    display.innerHTML = html;
}

yearSelect.addEventListener('change', function() {
    showBracket(parseInt(yearSelect.value));
});

document.getElementById('prev-year').addEventListener('click', function() {
    var idx = yearSelect.selectedIndex;
    if (idx > 0) {
        yearSelect.selectedIndex = idx - 1;
        showBracket(parseInt(yearSelect.value));
    }
});

document.getElementById('next-year').addEventListener('click', function() {
    var idx = yearSelect.selectedIndex;
    if (idx < yearSelect.options.length - 1) {
        yearSelect.selectedIndex = idx + 1;
        showBracket(parseInt(yearSelect.value));
    }
});

// Show the default year
showBracket(parseInt(yearSelect.value));


// --- SEED STATS ---
var seedStats = DATA.seedPerformanceStats.byRound;
var seedGrid = document.getElementById('seed-grid');

for (var s = 1; s <= 16; s++) {
    var tile = document.createElement('div');
    tile.className = 'seed-tile';
    tile.dataset.seed = s;
    var info = seedStats[s];
    tile.innerHTML =
        '<div class="seed-number">#' + s + '</div>' +
        '<div class="seed-ff">' + info.finalFour + ' Final Fours</div>';
    seedGrid.appendChild(tile);
}

seedGrid.addEventListener('click', function(e) {
    var tile = e.target.closest('.seed-tile');
    if (!tile) return;

    // Toggle selection
    document.querySelectorAll('.seed-tile').forEach(function(t) { t.classList.remove('selected'); });
    tile.classList.add('selected');

    var seed = parseInt(tile.dataset.seed);
    showSeedDetail(seed);
});

function showSeedDetail(seed) {
    var detail = document.getElementById('seed-detail');
    var info = seedStats[seed];
    detail.classList.remove('hidden');

    var champGamePct = (info.championshipGame / 160 * 100).toFixed(1);
    var rounds = [
        { label: 'Round of 32', pct: parseFloat(info.roundOf64Pct) },
        { label: 'Sweet 16', pct: parseFloat(info.sweetSixteenPct) },
        { label: 'Elite 8', pct: parseFloat(info.eliteEightPct || '0') },
        { label: 'Final Four', pct: parseFloat(info.finalFourPct) },
        { label: 'Championship Game', pct: parseFloat(champGamePct) },
        { label: 'Win Title', pct: parseFloat(info.championshipPct) }
    ];

    var html = '<h3>#' + seed + ' Seed Performance (1985-2025)</h3>';

    // Stats rows
    html += '<div class="stat-row"><span class="stat-label">First Round Record</span>' +
        '<span class="stat-value">' + info.firstRoundRecord + '</span></div>';
    html += '<div class="stat-row"><span class="stat-label">Final Four Appearances</span>' +
        '<span class="stat-value">' + info.finalFour + ' out of 160 chances</span></div>';
    html += '<div class="stat-row"><span class="stat-label">Championships</span>' +
        '<span class="stat-value">' + info.championships + '</span></div>';
    html += '<div class="stat-row"><span class="stat-label">Expected Wins Per Tournament</span>' +
        '<span class="stat-value">' + info.expectedWins + '</span></div>';

    // Progress bars for each round
    html += '<div style="margin-top: 20px;">';
    rounds.forEach(function(r) {
        if (r.pct === undefined || isNaN(r.pct)) return;
        if (r.pct === 0) {
            // Show a dash instead of a fake bar for 0%
            html += '<div class="progress-bar-container">' +
                '<div class="progress-bar-label"><span>' + r.label + '</span><span>0%</span></div>' +
                '<div class="progress-bar-bg"><div class="progress-bar-zero">Never</div></div></div>';
        } else {
            var barWidth = Math.max(r.pct, 3);
            html += '<div class="progress-bar-container">' +
                '<div class="progress-bar-label"><span>' + r.label + '</span><span>' + r.pct + '%</span></div>' +
                '<div class="progress-bar-bg"><div class="progress-bar-fill" style="width: ' + barWidth + '%">' +
                (r.pct >= 10 ? r.pct + '%' : '') + '</div></div></div>';
        }
    });
    html += '</div>';

    // Champion teams if any
    if (info.championTeams) {
        html += '<div class="seed-note">Champions as a #' + seed + ' seed: ' + info.championTeams + '</div>';
    }

    // Notes
    if (info.notes) {
        html += '<div class="seed-note">' + info.notes + '</div>';
    }

    detail.innerHTML = html;
}


// --- QUESTIONS ---
var answers = {
    ff1: function() {
        var info = seedStats[1];
        return '<h3>How often do #1 seeds make the Final Four?</h3>' +
            '<div class="big-stat">' + info.finalFourPct + '</div>' +
            '<p>Out of 160 total #1 seeds (4 per year x 40 tournaments), <strong>' + info.finalFour +
            '</strong> have reached the Final Four.</p>' +
            '<p class="detail">That means roughly <strong>1.6 out of 4</strong> #1 seeds make the Final Four each year. ' +
            'At least one #1 seed has made it in 37 of 40 tournaments!</p>';
    },
    champ1: function() {
        var bySeed = DATA.championshipSummary.bySeed;
        return '<h3>How often do #1 seeds win it all?</h3>' +
            '<div class="big-stat">65%</div>' +
            '<p>#1 seeds have won <strong>26 of 40</strong> championships since 1985.</p>' +
            '<p class="detail">That means nearly 2 out of every 3 champions were a #1 seed. Here are how other seeds compare:</p>' +
            '<ul>' +
            '<li><strong>#2 seeds:</strong> 5 titles (12.5%)</li>' +
            '<li><strong>#3 seeds:</strong> 4 titles (10%)</li>' +
            '<li><strong>#4 seeds:</strong> 2 titles (5%)</li>' +
            '<li><strong>#6 seed:</strong> 1 title - Kansas 1988</li>' +
            '<li><strong>#7 seed:</strong> 1 title - UConn 2014</li>' +
            '<li><strong>#8 seed:</strong> 1 title - Villanova 1985 (lowest ever!)</li>' +
            '</ul>';
    },
    upset16: function() {
        var upsets = DATA.notableUpsets.sixteenOverOne;
        var html = '<h3>Has a #16 seed ever beaten a #1 seed?</h3>' +
            '<div class="big-stat">Yes! Twice.</div>' +
            '<p>Out of 160 matchups, #16 seeds are just <strong>2-158</strong> against #1 seeds.</p><ul>';
        upsets.forEach(function(u) {
            html += '<li><strong>' + u.year + ':</strong> ' + u.winner + ' beat ' + u.loser +
                ' ' + u.score + ' &mdash; ' + u.notes + '</li>';
        });
        html += '</ul>';
        return html;
    },
    upset15: function() {
        var upsets = DATA.notableUpsets.fifteenOverTwo;
        var html = '<h3>How often do #15 seeds beat #2 seeds?</h3>' +
            '<div class="big-stat">11 times</div>' +
            '<p>In 160 matchups (6.9% of the time), a #15 seed has pulled off the upset:</p><ul>';
        upsets.forEach(function(u) {
            html += '<li><strong>' + u.year + ':</strong> ' + u.winner + ' over ' + u.loser +
                (u.notes ? ' &mdash; ' + u.notes : '') + '</li>';
        });
        html += '</ul>';
        return html;
    },
    cinderella: function() {
        return '<h3>What\'s the lowest seed to win the championship?</h3>' +
            '<div class="big-stat">#8 Villanova (1985)</div>' +
            '<p>Villanova entered as an 8-seed and stunned #1 Georgetown 66-64 in the title game, ' +
            'shooting an incredible 78.6% from the field.</p>' +
            '<p class="detail">Other low seeds that won it all:</p>' +
            '<ul>' +
            '<li><strong>#7 UConn (2014)</strong> &mdash; beat #8 Kentucky in the final</li>' +
            '<li><strong>#6 Kansas (1988)</strong> &mdash; "Danny and the Miracles"</li>' +
            '<li><strong>#4 Arizona (1997)</strong> &mdash; beat three #1 seeds</li>' +
            '<li><strong>#4 UConn (2023)</strong> &mdash; no top-3 seeds in the Final Four</li>' +
            '</ul>' +
            '<p class="detail">No seed lower than #8 has ever won the championship. No #5 seed has ever won it!</p>';
    },
    allones: function() {
        return '<h3>Have all four #1 seeds ever made the Final Four?</h3>' +
            '<div class="big-stat">Twice!</div>' +
            '<ul>' +
            '<li><strong>2008:</strong> Kansas, Memphis, North Carolina, UCLA &mdash; Kansas won the title on Mario Chalmers\' clutch 3-pointer in OT</li>' +
            '<li><strong>2025:</strong> Florida, Auburn, Duke, Houston &mdash; Florida won 65-63 over Houston</li>' +
            '</ul>' +
            '<p class="detail">Out of 40 tournaments, it\'s only happened twice. Most years, at least one lower seed crashes the party!</p>';
    },
    noones: function() {
        var html = '<h3>Has there been a Final Four with no #1 seeds?</h3>' +
            '<div class="big-stat">Yes! Multiple times.</div>' +
            '<p>Years with zero #1 seeds in the Final Four:</p><ul>';
        // Find years with no 1-seeds in Final Four
        tournaments.forEach(function(t) {
            if (t.cancelled) return;
            var hasOne = t.finalFour.some(function(team) { return team.seed === 1; });
            if (!hasOne) {
                var seeds = t.finalFour.map(function(team) { return '#' + team.seed; }).join(', ');
                html += '<li><strong>' + t.year + ':</strong> Seeds ' + seeds + ' &mdash; ' +
                    t.champion.team + ' (' + t.champion.seed + ') won</li>';
            }
        });
        html += '</ul>';
        html += '<p class="detail">2011 was the only year with no #1 or #2 seeds. 2023 had no #1, #2, or #3 seeds!</p>';
        return html;
    },
    repeat: function() {
        return '<h3>Has any team won back-to-back championships?</h3>' +
            '<div class="big-stat">3 times since 1985</div>' +
            '<ul>' +
            '<li><strong>Duke (1991 & 1992)</strong> &mdash; Coach K\'s Blue Devils dominated back-to-back</li>' +
            '<li><strong>Florida (2006 & 2007)</strong> &mdash; Same core of players returned to repeat</li>' +
            '<li><strong>UConn (2023 & 2024)</strong> &mdash; Dan Hurley led the Huskies to consecutive titles</li>' +
            '</ul>' +
            '<p class="detail">Before the 64-team era, UCLA won an incredible 7 in a row (1967-1973)!</p>';
    },
    mostchamps: function() {
        // Count championships from data
        var counts = {};
        tournaments.forEach(function(t) {
            if (t.cancelled) return;
            var team = t.champion.team;
            counts[team] = (counts[team] || 0) + 1;
        });
        var sorted = Object.entries(counts).sort(function(a, b) { return b[1] - a[1]; });

        var html = '<h3>Which teams have won the most championships (since 1985)?</h3>';
        html += '<ul>';
        sorted.forEach(function(entry) {
            if (entry[1] >= 2) {
                var years = tournaments.filter(function(t) {
                    return !t.cancelled && t.champion.team === entry[0];
                }).map(function(t) { return t.year; }).join(', ');
                html += '<li><strong>' + entry[0] + ': ' + entry[1] + ' titles</strong> (' + years + ')</li>';
            }
        });
        html += '</ul>';
        var oneTimers = sorted.filter(function(e) { return e[1] === 1; }).map(function(e) { return e[0]; });
        html += '<p class="detail">Single-title winners: ' + oneTimers.join(', ') + '</p>';
        return html;
    },
    seed5: function() {
        return '<h3>Why haven\'t #5 seeds ever won the championship?</h3>' +
            '<div class="big-stat">0 titles in 40 years</div>' +
            '<p>#5 seeds are the <strong>highest seed to never win a championship</strong>. ' +
            'They\'ve been runner-up 4 times but always fallen short in the final game.</p>' +
            '<p class="detail">Runner-up finishes: Florida (2000), Indiana (2002), Butler (2010), San Diego State (2023).</p>' +
            '<p class="detail">Meanwhile, lower seeds like #6, #7, and #8 have each won a title. ' +
            'It\'s one of the strangest stats in March Madness history!</p>';
    },
    eleven: function() {
        return '<h3>How do #11 seeds compare to #9 and #10 seeds?</h3>' +
            '<div class="big-stat">#11 seeds: 6 Final Fours</div>' +
            '<p>This is one of the weirdest stats in March Madness! Even though #11 seeds are worse than #9 or #10 seeds, ' +
            'they\'ve made <strong>more</strong> Final Fours:</p>' +
            '<ul>' +
            '<li><strong>#11 seeds:</strong> 6 Final Fours (LSU 1986, George Mason 2006, VCU 2011, Loyola Chicago 2018, UCLA 2021, NC State 2024)</li>' +
            '<li><strong>#10 seeds:</strong> 1 Final Four (Syracuse 2016)</li>' +
            '<li><strong>#9 seeds:</strong> 2 Final Fours (Wichita State 2013, FAU 2023)</li>' +
            '</ul>' +
            '<p class="detail">Why? One theory: #11 seeds often play in the First Four (play-in games), so they\'re "battle-tested." ' +
            'They also tend to play #3 seeds in the second round, while #9/#10 seeds face tougher #1/#2 seeds earlier.</p>';
    },
    coinflip: function() {
        return '<h3>What\'s the closest matchup in Round 1?</h3>' +
            '<div class="big-stat">#8 vs #9: Dead even!</div>' +
            '<p>The 8 vs 9 matchup is an almost perfect coin flip. #8 seeds and #9 seeds are <strong>80-80</strong> ' +
            'against each other since 1985.</p>' +
            '<p class="detail">This makes sense because these teams are very close in skill level. ' +
            'The #8 seed is the 8th best team in their region, and the #9 seed is the 9th best. ' +
            'Hardly any difference!</p>' +
            '<p class="detail">The 5 vs 12 matchup is also famous: #12 seeds win about 35% of the time, ' +
            'making it the most popular upset pick every year.</p>';
    }
};

document.querySelectorAll('.q-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
        var key = btn.dataset.q;
        var answerBox = document.getElementById('answer-box');
        answerBox.classList.remove('hidden');
        answerBox.innerHTML = answers[key]();
        answerBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
});


// --- UPSETS ---
function renderUpsets() {
    var container = document.getElementById('upsets-display');
    var upsets = DATA.notableUpsets;
    var html = '';

    // 16 over 1
    html += '<div class="upset-category"><h3>16-Seed Beats 1-Seed (The Unthinkable)</h3>';
    upsets.sixteenOverOne.forEach(function(u) {
        html += '<div class="upset-card">' +
            '<div class="upset-year">' + u.year + '</div>' +
            '<div class="upset-info">' +
            '<div class="matchup">#' + u.winnerSeed + ' ' + u.winner + ' defeats #' + u.loserSeed + ' ' + u.loser + ' ' + u.score + '</div>' +
            '<div class="upset-note">' + u.notes + '</div></div></div>';
    });
    html += '</div>';

    // 15 over 2
    html += '<div class="upset-category"><h3>15-Seed Beats 2-Seed (11 times!)</h3>';
    upsets.fifteenOverTwo.forEach(function(u) {
        html += '<div class="upset-card">' +
            '<div class="upset-year">' + u.year + '</div>' +
            '<div class="upset-info">' +
            '<div class="matchup">#15 ' + u.winner + ' over #2 ' + u.loser + '</div>' +
            (u.notes ? '<div class="upset-note">' + u.notes + '</div>' : '') +
            '</div></div>';
    });
    html += '</div>';

    // Historic upsets
    html += '<div class="upset-category"><h3>Other Historic Upsets</h3>';
    upsets.otherHistoricUpsets.forEach(function(u) {
        html += '<div class="upset-card">' +
            '<div class="upset-year">' + u.year + '</div>' +
            '<div class="upset-info">' +
            '<div class="matchup">' + u.description + '</div>' +
            '<div class="upset-note">' + u.round + '</div></div></div>';
    });
    html += '</div>';

    container.innerHTML = html;
}

renderUpsets();


// --- FUN FACTS ---
function renderFacts() {
    var container = document.getElementById('facts-display');
    var html = '';
    DATA.funFacts.forEach(function(fact, i) {
        html += '<div class="fact-card">' +
            '<div class="fact-number">' + (i + 1) + '</div>' +
            '<div>' + fact + '</div></div>';
    });
    container.innerHTML = html;
}

renderFacts();


// --- HEATMAP: Seed vs Seed ---
(function() {
    var container = document.getElementById('heatmap-display');
    if (!container) return;

    var matchups = DATA.seedMatchups;

    // Build a lookup: getMatchup(row, col) returns { winPct, wins, losses, games } from row's perspective
    function getMatchup(row, col) {
        if (row === col) return null;
        var lo = Math.min(row, col);
        var hi = Math.max(row, col);
        var key = lo + 'v' + hi;
        var m = matchups[key];
        if (!m) return undefined; // no data
        if (row === lo) {
            return { winPct: m.lw / m.g, wins: m.lw, losses: m.hw, games: m.g };
        } else {
            return { winPct: m.hw / m.g, wins: m.hw, losses: m.lw, games: m.g };
        }
    }

    // Color scale: red (0%) -> yellow (50%) -> green (100%)
    function heatColor(pct) {
        var r, g, b;
        if (pct <= 0.5) {
            var t = pct / 0.5;
            r = Math.round(180 - t * 60);
            g = Math.round(40 + t * 140);
            b = Math.round(40 + t * 20);
        } else {
            var t = (pct - 0.5) / 0.5;
            r = Math.round(120 - t * 80);
            g = Math.round(180 + t * 40);
            b = Math.round(60 - t * 10);
        }
        return 'rgb(' + r + ',' + g + ',' + b + ')';
    }

    // Build table
    var html = '<table class="heatmap-table"><thead><tr><th></th>';
    for (var c = 1; c <= 16; c++) {
        html += '<th class="col-header">#' + c + '</th>';
    }
    html += '</tr></thead><tbody>';

    for (var row = 1; row <= 16; row++) {
        html += '<tr><th class="row-header">#' + row + '</th>';
        for (var col = 1; col <= 16; col++) {
            if (row === col) {
                html += '<td class="hm-self">&mdash;</td>';
            } else {
                var m = getMatchup(row, col);
                if (m === undefined) {
                    html += '<td class="hm-nodata">N/A</td>';
                } else {
                    var pctDisplay = Math.round(m.winPct * 100);
                    var bg = heatColor(m.winPct);
                    var textColor = (m.winPct > 0.35 && m.winPct < 0.75) ? '#111' : 'white';
                    html += '<td style="background:' + bg + ';color:' + textColor + '"' +
                        ' data-row="' + row + '" data-col="' + col + '"' +
                        ' data-wins="' + m.wins + '" data-losses="' + m.losses + '"' +
                        ' data-games="' + m.games + '" data-pct="' + pctDisplay + '">' +
                        pctDisplay + '%</td>';
                }
            }
        }
        html += '</tr>';
    }
    html += '</tbody></table>';

    container.innerHTML = html;

    // Tooltip
    var tip = document.createElement('div');
    tip.className = 'heatmap-tooltip';
    document.body.appendChild(tip);

    container.addEventListener('mousemove', function(e) {
        var td = e.target.closest('td[data-row]');
        if (!td) { tip.style.display = 'none'; return; }

        var row = td.dataset.row;
        var col = td.dataset.col;
        var wins = td.dataset.wins;
        var losses = td.dataset.losses;
        var games = td.dataset.games;
        var pct = td.dataset.pct;

        tip.innerHTML = '<strong>#' + row + ' seed vs #' + col + ' seed</strong><br>' +
            'Record: <strong>' + wins + '-' + losses + '</strong> (' + games + ' games)<br>' +
            'Win rate: <strong>' + pct + '%</strong>';
        tip.style.display = 'block';
        tip.style.left = (e.clientX + 16) + 'px';
        tip.style.top = (e.clientY - 10) + 'px';
    });

    container.addEventListener('mouseleave', function() {
        tip.style.display = 'none';
    });
})();


// --- LINE CHART: Seed Win % by Round ---
(function() {
    var canvas = document.getElementById('seed-line-chart');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var chartInitialized = false;

    var dpr = window.devicePixelRatio || 1;
    var W = 0;
    var H = 0;

    function sizeCanvas() {
        var rect = canvas.getBoundingClientRect();
        if (rect.width === 0) return false; // still hidden
        W = rect.width;
        H = rect.height;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return true;
    }

    var roundLabels = ['Round of 64', 'Round of 32', 'Sweet 16', 'Elite 8', 'Final Four', 'Championship'];
    var roundKeys = ['roundOf64Pct', 'sweetSixteenPct', 'eliteEightPct', 'finalFourPct', 'championshipPct'];

    var dataRoundLabels = ['Round of 32', 'Sweet 16', 'Elite 8', 'Final Four', 'Title Game', 'Win Title'];

    // Colors for seeds 1-16
    var seedColors = [
        '#ff4444', '#ff7733', '#ffaa22', '#ffdd00',
        '#aadd00', '#44cc44', '#22bbaa', '#22aadd',
        '#4488ff', '#6655ff', '#8844ee', '#aa33cc',
        '#cc2299', '#dd4477', '#887766', '#666666'
    ];

    // Build data for each seed
    var seedLines = [];
    for (var s = 1; s <= 16; s++) {
        var info = seedStats[s];
        var champGamePct = parseFloat((info.championshipGame / 160 * 100).toFixed(1));
        var points = [
            parseFloat(info.roundOf64Pct) || 0,
            parseFloat(info.sweetSixteenPct) || 0,
            parseFloat(info.eliteEightPct || '0') || 0,
            parseFloat(info.finalFourPct) || 0,
            champGamePct || 0,
            parseFloat(info.championshipPct) || 0
        ];
        seedLines.push({ seed: s, points: points, visible: s <= 6, color: seedColors[s - 1] });
    }

    // Chart dimensions
    var pad = { top: 20, right: 25, bottom: 45, left: 55 };
    var chartW, chartH;
    var maxY = 100;

    function xPos(i) { return pad.left + (i / (dataRoundLabels.length - 1)) * chartW; }
    function yPos(val) { return pad.top + chartH - (val / maxY) * chartH; }

    function draw() {
        chartW = W - pad.left - pad.right;
        chartH = H - pad.top - pad.bottom;
        ctx.clearRect(0, 0, W, H);

        // Grid lines
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        for (var g = 0; g <= 100; g += 20) {
            var gy = yPos(g);
            ctx.beginPath();
            ctx.moveTo(pad.left, gy);
            ctx.lineTo(W - pad.right, gy);
            ctx.stroke();

            // Y axis labels
            ctx.fillStyle = '#6666aa';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(g + '%', pad.left - 8, gy + 4);
        }

        // X axis labels
        ctx.fillStyle = '#8888cc';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        dataRoundLabels.forEach(function(label, i) {
            ctx.fillText(label, xPos(i), H - pad.bottom + 20);
        });

        // Vertical grid lines
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        dataRoundLabels.forEach(function(_, i) {
            ctx.beginPath();
            ctx.moveTo(xPos(i), pad.top);
            ctx.lineTo(xPos(i), pad.top + chartH);
            ctx.stroke();
        });

        // Draw lines for each visible seed
        seedLines.forEach(function(line) {
            if (!line.visible) return;

            ctx.strokeStyle = line.color;
            ctx.lineWidth = 2.5;
            ctx.lineJoin = 'round';
            ctx.beginPath();
            line.points.forEach(function(val, i) {
                var x = xPos(i);
                var y = yPos(val);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();

            // Draw dots
            line.points.forEach(function(val, i) {
                var x = xPos(i);
                var y = yPos(val);
                ctx.fillStyle = line.color;
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, Math.PI * 2);
                ctx.fill();
            });
        });
    }

    // --- Tooltip on hover ---
    var tooltip = document.createElement('div');
    tooltip.style.cssText = 'position:absolute;pointer-events:none;background:rgba(20,20,50,0.95);' +
        'border:1px solid rgba(255,170,51,0.5);border-radius:8px;padding:8px 12px;font-size:13px;' +
        'color:white;display:none;z-index:10;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.4);';
    canvas.parentElement.style.position = 'relative';
    canvas.parentElement.appendChild(tooltip);

    canvas.addEventListener('mousemove', function(e) {
        var canvasRect = canvas.getBoundingClientRect();
        var mx = e.clientX - canvasRect.left;
        var my = e.clientY - canvasRect.top;

        // Find the closest visible dot
        var bestDist = 30; // max pixel distance to trigger
        var bestHit = null;
        seedLines.forEach(function(line) {
            if (!line.visible) return;
            line.points.forEach(function(val, i) {
                var x = xPos(i);
                var y = yPos(val);
                var dist = Math.sqrt((mx - x) * (mx - x) + (my - y) * (my - y));
                if (dist < bestDist) {
                    bestDist = dist;
                    bestHit = { seed: line.seed, round: dataRoundLabels[i], val: val, color: line.color, x: x, y: y };
                }
            });
        });

        if (bestHit) {
            tooltip.style.display = 'block';
            tooltip.innerHTML = '<span style="color:' + bestHit.color + ';font-weight:bold;">#' +
                bestHit.seed + ' seed</span><br>' + bestHit.round + ': <strong>' + bestHit.val + '%</strong>';
            // Position tooltip, keeping it on screen
            var tx = bestHit.x + 14;
            var ty = bestHit.y - 40;
            if (tx + 140 > W) tx = bestHit.x - 140;
            if (ty < 0) ty = bestHit.y + 14;
            tooltip.style.left = tx + 'px';
            tooltip.style.top = ty + 'px';
        } else {
            tooltip.style.display = 'none';
        }
    });

    canvas.addEventListener('mouseleave', function() {
        tooltip.style.display = 'none';
    });

    function initChart() {
        if (chartInitialized) return;
        if (!sizeCanvas()) return; // tab still hidden
        chartInitialized = true;
        draw();
    }

    // Build legend right away (it's just buttons)
    var legendEl = document.getElementById('chart-legend');
    seedLines.forEach(function(line) {
        var item = document.createElement('div');
        item.className = 'legend-item' + (line.visible ? '' : ' dimmed');
        item.innerHTML = '<div class="legend-swatch" style="background:' + line.color + '"></div>#' + line.seed;
        item.addEventListener('click', function() {
            line.visible = !line.visible;
            item.classList.toggle('dimmed');
            if (chartInitialized) draw();
        });
        legendEl.appendChild(item);
    });

    // Draw when the Seeds tab becomes visible
    document.querySelectorAll('.nav-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            if (btn.dataset.section === 'seeds') {
                // Small delay so the section is visible before measuring
                setTimeout(function() {
                    if (!chartInitialized) {
                        initChart();
                    } else {
                        sizeCanvas();
                        draw();
                    }
                }, 50);
            }
        });
    });

    // Redraw on resize (only if already initialized)
    window.addEventListener('resize', function() {
        if (!chartInitialized) return;
        if (sizeCanvas()) {
            chartW = W - pad.left - pad.right;
            chartH = H - pad.top - pad.bottom;
            draw();
        }
    });
})();
