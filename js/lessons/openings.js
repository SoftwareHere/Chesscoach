/*
 * Lesson format (all guides):
 *   guided.moves: a move, or an object { m, say } to pause with a note,
 *   or { m, ask, hint, why, also, wrong } to stop and let the player find m.
 *   `also` lists other good moves; `wrong` maps tempting moves to a reply.
 *   live.goals: see GOALS in feedback.js.
 */
var GUIDES = globalThis.GUIDES = globalThis.GUIDES || [];
GUIDES.push({
  id: 'openings', name: 'Openings', piece: 'p',
  about: 'Reach a middlegame you understand, with your king safe and your pieces working.',
  lessons: [
    {
      id: 'op-italian', name: 'The Italian plan',
      idea: 'Build slowly: small centre, castled king, then prepare d4.',
      points: ['Aim the bishop at f7, the square only the king defends.', 'c3 and d3 keep your centre solid and leave d4 for later.', 'The b1-knight travels d2-f1-g3 to join the kingside.'],
      guided: {
        title: 'The quiet Italian', side: 'w',
        intro: 'The modern Italian is a slow squeeze. Nothing gets traded early, so knowing where the pieces go is worth more than memorised moves.',
        moves: [
          'e4', 'e5', 'Nf3', { m: 'Nc6', say: 'Black defends e5. Your king knight is out, so the bishop is next.' },
          { m: 'Bc4', ask: 'Develop your bishop to its most active square.', hint: 'Which square near Black\'s king is defended only by the king?', why: 'From c4 the bishop looks straight at f7, the weakest point in Black\'s camp.', also: ['Bb5'], wrong: { Bd3: 'On d3 the bishop blocks your d-pawn and shuts in the other bishop.', Be2: 'Safe, but passive. The bishop has better squares while the diagonal is open.' } },
          'Bc5',
          { m: 'c3', ask: 'Black copied you. Prepare to build a bigger centre.', hint: 'You would like to play d4 and recapture with a pawn.', why: 'c3 supports a later d4 and gives the bishop a retreat square on c2.', also: ['O-O', 'd3', 'b4'], wrong: { Ng5: 'Black\'s queen covers g5, so the knight is simply lost.', 'Bxf7+': 'After the king takes, you have one pawn for a bishop and no follow-up.' } },
          'Nf6',
          { m: 'd3', ask: 'Your e4-pawn is attacked. Defend it without starting a fight.', hint: 'A pawn defender is the most reliable one, and it opens a line for your other bishop.', why: 'd3 holds e4 firmly. You keep the option of d4 once you are castled.', also: ['d4'], wrong: { Ng5: 'Going for f7 too early: Black simply castles, and your knight will be chased back.' } },
          'd6',
          { m: 'O-O', ask: 'The centre is stable. What comes before any attack?', hint: 'Your king is still on an open board.', why: 'With the king safe and the rook near the e-file, you can start real plans.', also: ['Bb3', 'Nbd2', 'b4', 'h3', 'a4', 'Bg5'] },
          'O-O', { m: 'Re1', say: 'The rook backs up e4 and clears f1 for the knight. Watch the route: b1-d2-f1-g3.' }, 'a6',
          { m: 'Bb3', say: 'The bishop steps back before ...Na5 or ...b5 can chase it. Keeping this bishop is part of the plan.' }, 'Ba7',
          { m: 'h3', ask: 'Black would like to pin your f3-knight with ...Bg4. Stop it.', hint: 'One small pawn move takes g4 away.', why: 'h3 prevents the pin. It costs a move, but in a slow position that is a fair price.', also: ['Nbd2', 'Bg5', 'Be3', 'a4', 'Bc2'] },
          'h6',
          { m: 'Nbd2', ask: 'One piece has not moved yet. Start its journey.', hint: 'It is heading for f1, then g3.', why: 'From d2 the knight goes to f1 and g3, where it eyes f5. The c1-bishop is only blocked for a moment.', also: ['a4', 'Be3'], wrong: { Na3: 'The knight can go this way, but a3 is far from the kingside where it is needed.' } },
          'Re8', 'Nf1', 'Be6', { m: 'Ng3', say: 'Every white piece has a job: the bishop watches f7, the knight eyes f5, the rook supports e4, and d4 is ready. That is the setup to aim for.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6', side: 'w', bot: 1, moves: 14,
        brief: 'You have reached the main Italian position. Finish developing with the plan you just saw, then look for d4.',
        goals: [{ t: 'castle', by: 4, text: 'Castle within 4 moves' }, { t: 'develop', n: 4, by: 10, text: 'Move all four knights and bishops off their starting squares by move 10' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'op-queens-gambit', name: 'The Queen\'s Gambit',
      idea: 'Offer the c-pawn to pull Black\'s centre apart, then use the c-file.',
      points: ['The c4-pawn is not really lost: White wins it back at once.', 'Develop the c1-bishop before you close it in with e3.', 'A rook on c1 gains power when the c-file opens.'],
      guided: {
        title: 'Queen\'s Gambit Declined', side: 'w',
        intro: 'White uses the c-pawn to question Black\'s hold on d5. This is the classical main line, played at world championship level for a century.',
        moves: [
          'd4', 'd5',
          { m: 'c4', ask: 'Challenge Black\'s d5-pawn straight away.', hint: 'Attack it from the side with a pawn.', why: 'If Black takes on c4, you gain the centre with e3 or e4 and win the pawn back.', also: ['Nf3', 'Bf4'], wrong: { e4: 'That gives up a pawn with much less in return. The c-pawn does this job better.' } },
          'e6', 'Nc3', { m: 'Nf6', say: 'Black\'s centre is solid, but the e6-pawn locks in the c8-bishop. That bishop is Black\'s long-term problem.' },
          { m: 'Bg5', ask: 'Develop a piece and add indirect pressure to d5.', hint: 'Go after the knight that defends d5.', why: 'The pin on f6 weakens Black\'s grip on d5. The bishop also gets out before e3 closes the door.', also: ['cxd5', 'Nf3', 'Bf4'], wrong: { e3: 'Playable, but your own c1-bishop is now locked in. Bring it out first.' } },
          'Be7',
          { m: 'e3', ask: 'Your bishop is out. Now support the centre and open the way for the other one.', hint: 'A modest pawn move protects both d4 and c4.', why: 'e3 is right now that the c1-bishop is already outside the pawn chain.', also: ['Nf3', 'Bxf6', 'cxd5', 'Qc2', 'Rc1'] },
          'O-O', 'Nf3', 'Nbd7',
          { m: 'Rc1', ask: 'Which file will probably open? Put a rook there early.', hint: 'Look at the pawn tension between c4 and d5.', why: 'Once the c- and d-pawns are traded, this rook will bear down on c7.', also: ['Qc2', 'Bd3', 'cxd5', 'Be2', 'a3'] },
          'c6', { m: 'Bd3', say: 'Developing invites Black to take on c4, which costs you a tempo. Black waited for exactly this moment.' }, 'dxc4',
          { m: 'Bxc4', ask: 'Win the pawn back.', hint: 'Recapture with a developed piece.', why: 'You have more space and freer pieces. Black has a solid but cramped position.' },
          'Nd5',
          { m: 'Bxe7', ask: 'Black offers to trade bishops. How do you respond?', hint: 'Your bishop is attacked by the one on e7.', why: 'Trading is simplest. Black frees the position slightly, and you keep the better centre.', also: ['h4'], wrong: { Bh4: 'Black trades on h4, and after your knight takes back, the queen captures it for free.' } },
          'Qxe7',
          { m: 'O-O', ask: 'Finish your development.', hint: 'One thing is left before the middlegame starts.', why: 'Everything is developed. Now you can think about e4, taking all of the centre.', also: ['Ne4', 'Qc2'] },
          'Nxc3', { m: 'Rxc3', say: 'Black will play ...e5 to free the c8-bishop. You still have the easier game: better development and pressure down the c-file.' }
        ]
      },
      live: {
        start: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6', side: 'w', bot: 1, moves: 14,
        brief: 'Black has asked your bishop a question with ...h6. Keep developing, put a rook on the c-file, and look for the right moment to trade on d5.',
        goals: [{ t: 'castle', by: 7, text: 'Castle within 7 moves' }, { t: 'pieceTo', piece: 'r', files: 'c', text: 'Put a rook on the c-file' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'op-two-knights', name: 'Answering 1.e4 as Black',
      idea: 'Meet an early attack with activity: give a pawn, gain time.',
      points: ['When White attacks early, count developed pieces, not just pawns.', 'Hit back in the centre with ...d5.', 'Each time you chase a white piece, you gain a move.'],
      guided: {
        title: 'Two Knights Defence', side: 'b',
        intro: 'White goes for f7 on move 4. Black gives up a pawn and gets a lead in development. You will see this at every club.',
        moves: [
          'e4', { m: 'e5', ask: 'Claim your share of the centre.', hint: 'Meet the pawn head on.', why: 'e5 stops d4 from coming easily and frees your bishop and queen.', also: ['c5', 'e6', 'c6'] },
          'Nf3', { m: 'Nc6', ask: 'e5 is attacked. Defend it with a developing move.', hint: 'Use a knight, on its natural square.', why: 'It defends and develops at the same time.', also: ['Nf6', 'd6'], wrong: { f6: 'This weakens your king and loses to Nxe5, because fxe5 allows Qh5+.', Qe7: 'It defends, but the queen blocks your own bishop.' } },
          'Bc4', { m: 'Nf6', ask: 'Develop and put a question to White.', hint: 'You can attack e4.', why: 'White has to do something about e4.', also: ['Bc5', 'Be7'], wrong: { h6: 'It stops Ng5, but spends a whole move without developing.' } },
          { m: 'Ng5', say: 'White attacks f7 twice: bishop and knight. You cannot add enough defenders, so cut the bishop\'s diagonal.' },
          { m: 'd5', ask: 'f7 is under fire. Block the bishop\'s view.', hint: 'A central pawn can close the c4-f7 diagonal with tempo.', why: 'The pawn shuts out the bishop and opens your own pieces.', wrong: { Qe7: 'White takes on f7 and your king is stuck in the centre.', d6: 'This does not stop Nxf7, which forks your queen and rook.', h6: 'Too late: Nxf7 forks your queen and rook.' } },
          'exd5',
          { m: 'Na5', ask: 'Taking back on d5 walks into a sacrifice on f7. Find a safer active move.', hint: 'Attack the piece that causes all the trouble.', why: 'The knight hits the bishop. You give up a pawn and gain time.', also: ['b5', 'Nd4'], wrong: { Nxd5: 'Natural, but Nxf7! drags your king into the open. That is the Fried Liver Attack.' } },
          'Bb5+',
          { m: 'c6', ask: 'Answer the check while opening lines.', hint: 'Block with a pawn that also attacks the bishop.', why: 'White must trade or retreat, and your pieces get open files.', also: ['Bd7'] },
          'dxc6',
          { m: 'bxc6', ask: 'Recapture.', hint: 'Keep hitting the bishop.', why: 'The bishop has to move a third time.', wrong: { Nxc6: 'Playable, but it lets White\'s bishop stay put. Taking with the pawn gains a move.' } },
          'Be2',
          { m: 'h6', ask: 'Which other white piece can you chase?', hint: 'The knight that started all this is still on g5.', why: 'You gain another move. White\'s pieces go backwards while yours go forward.' },
          'Nf3',
          { m: 'e4', ask: 'Keep the initiative going.', hint: 'You can chase the same knight again.', why: 'Now the knight must land somewhere awkward.', wrong: { Bd6: 'Developing, but it lets White settle with d3. You have a way to gain another move.' } },
          'Ne5', { m: 'Bd6', say: 'You are a pawn down, but White has moved the same pieces over and over. Black has open lines and easy development, which is fair compensation.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5', side: 'b', bot: 1, moves: 14,
        brief: 'You are a pawn down with a lead in development. Bring your pieces out with threats and castle before White catches up.',
        goals: [{ t: 'castle', by: 5, text: 'Castle within 5 moves' }, { t: 'develop', n: 4, by: 9, text: 'Have all four knights and bishops off their starting squares by move 9' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'op-punish', name: 'Punishing early mistakes',
      idea: 'When a piece is only pinned to the queen, look for a bigger threat to the king.',
      points: ['Undeveloped opponents are open to forcing play.', 'A pin against the queen can be broken if mate follows.', 'Check that the trick works before you play it: what if they do not take?'],
      guided: {
        title: 'Légal\'s Mate', side: 'w',
        intro: 'A trap from the 1700s that still wins games. Black pins your knight and forgets to develop. You ignore the pin.',
        moves: [
          'e4', 'e5', 'Nf3', { m: 'd6', say: 'Solid, but slow. Black\'s f8-bishop is now shut in.' },
          { m: 'Bc4', ask: 'Develop with an eye on f7.', hint: 'The same active bishop square as in the Italian.', why: 'The bishop points at f7.', also: ['d4', 'Bb5+', 'Nc3'] },
          { m: 'Bg4', say: 'Black pins your knight to the queen, but has no other piece out.' },
          { m: 'Nc3', ask: 'Do not rush. Add another attacker first.', hint: 'Bring out the other knight.', why: 'From c3 the knight can jump to d5, which matters in a moment.', also: ['h3', 'd4', 'c3', 'O-O', 'd3'] },
          { m: 'g6', say: 'Black prepares ...Bg7 and neglects the king. Look at every forcing move now.' },
          { m: 'Nxe5', ask: 'The pinned knight can move! Work out what happens if Black takes your queen.', hint: 'Imagine the queen is gone. Which checks do your bishop and knights have?', why: 'If Black takes the queen, you mate in two. If Black takes the knight, Qxg4 leaves you a pawn up.', also: ['h3'], wrong: { 'Bxf7+': 'Close, but the king takes, and your knight on f3 is still pinned. Remove the pin first.' } },
          'Bxd1',
          { m: 'Bxf7+', ask: 'Black took the queen. Finish it.', hint: 'Start with a check that leaves only one square.', why: 'The knight on e5 protects the bishop, so the king must step to e7.', wrong: { Nxd1: 'That only wins back a piece. You have a forced mate.' } },
          'Ke7',
          { m: 'Nd5#', ask: 'Deliver mate.', hint: 'Your c3-knight covers the last squares.', why: 'Three minor pieces mate the king in the middle of the board, with White\'s queen already captured.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 f6', side: 'w', bot: 1, moves: 12,
        brief: 'Black defended e5 with ...f6, which opens the king\'s diagonal. Look for a forcing way to punish it, then keep the pressure on.',
        goals: [{ t: 'castle', by: 9, text: 'Castle within 9 moves' }, { t: 'edge', min: 1, text: 'Finish at least 1 pawn better by the engine\'s count' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    }
  ]
});
