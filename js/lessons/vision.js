var GUIDES = globalThis.GUIDES = globalThis.GUIDES || [];
GUIDES.push({
  id: 'vision', name: 'Game vision', piece: 'b',
  about: 'See what is attacked, what is loose and what your opponent wants, before you move.',
  lessons: [
    {
      id: 'gv-loose', name: 'Loose pieces',
      idea: 'Undefended pieces are targets. Find one, then look for a move that hits it.',
      points: ['Before each move, name every undefended piece on both sides.', 'A queen on an open diagonal can hit two targets at once.', 'Defending your loose pieces early prevents most tactics.'],
      guided: {
        title: 'The greedy c-pawn', side: 'w',
        intro: 'Black takes a gambit pawn and tries to keep it. Holding on to it leaves a rook without a defender.',
        moves: [
          'd4', 'd5', 'c4', 'dxc4',
          { m: 'e3', ask: 'Black took the pawn. Start winning it back.', hint: 'Open a line for the bishop that attacks c4.', why: 'Now Bxc4 is coming.', also: ['e4', 'Nf3', 'Nc3', 'Qa4+'] },
          { m: 'b5', say: 'Black defends c4. This is the mistake: the long diagonal to a8 is getting thin.' },
          { m: 'a4', ask: 'Undermine the pawn chain.', hint: 'Attack b5 from the side.', why: 'If the b5-pawn goes, c4 falls too.', wrong: { Bxc4: 'The pawn on b5 simply takes your bishop.' } },
          'c6',
          { m: 'axb5', ask: 'Open the position.', hint: 'Trade pawns and see which lines open.', why: 'The c6-pawn will leave the diagonal when it recaptures.', also: ['b3'] },
          'cxb5',
          { m: 'Qf3', ask: 'One black piece has no defender. Attack it.', hint: 'Look along the diagonal from f3 to a8.', why: 'The a8-rook is loose and cannot escape. Black must lose material.', wrong: { Bxc4: 'The b5-pawn still guards c4.' } },
          { m: 'Nc6', say: 'Black gives up a knight to save the rook.' },
          { m: 'Qxc6+', ask: 'Collect.', hint: 'Take it with check.', why: 'You have won a clean piece.' },
          'Bd7', { m: 'Qf3', say: 'The queen steps back to safety with an extra knight\'s worth of material. It all came from one undefended rook.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nc6 Bc4 d6 c3 Bg4', side: 'w', bot: 1, moves: 12,
        brief: 'Black\'s bishop has left c8. Which black pawns lost a defender? Find a move that hits two of them.',
        goals: [{ t: 'gain', n: 1, text: 'Win at least a pawn' }, { t: 'motif', name: 'fork', text: 'Play a double attack' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'gv-cct', name: 'Checks, captures, threats',
      idea: 'On every move, look at forcing moves first, even the ones that look absurd.',
      points: ['Checks leave the fewest replies, so they are the easiest to calculate.', 'Do not reject a sacrifice until you have looked one move past it.', 'A double check forces the king to move.'],
      guided: {
        title: 'Réti - Tartakower, Vienna 1910', side: 'w',
        intro: 'An 11-move win between two famous masters. Black looks fine, and one check changes everything.',
        moves: [
          'e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', { m: 'Qd3', say: 'An unusual way to defend the knight. The queen eyes the d-file.' }, 'e5',
          { m: 'dxe5', ask: 'Black opens the centre early. Do you take?', hint: 'Captures come right after checks on your list.', why: 'It opens the d-file, where your queen already stands.', also: ['Nxf6+', 'Nf3'] },
          'Qa5+',
          { m: 'Bd2', ask: 'Block the check with a developing move.', hint: 'The c1-bishop can come out with tempo on the queen.', why: 'It blocks, develops and attacks the queen.', wrong: { c3: 'Black takes on e5 with the queen and has no problems. Block with a piece that gains time.' } },
          'Qxe5',
          { m: 'O-O-O', ask: 'Your e4-knight is attacked twice and pinned. Find a move that ignores it.', hint: 'Which move brings your king to safety and a rook to the d-file at once?', why: 'The knight is bait. If Black takes it, the d-file opens onto the king.', wrong: { f3: 'It holds the knight, but you miss a much stronger move that develops a rook.' } },
          { m: 'Nxe4', say: 'Black takes the bait. List your checks, including the ridiculous one.' },
          { m: 'Qd8+', ask: 'Checks first. All of them.', hint: 'The most expensive piece makes the most forcing move.', why: 'The king has to take, and it lands on the d-file in front of your rook and bishop.', wrong: { Qxe4: 'Reasonable and level, but there is a forced mate.' } },
          'Kxd8',
          { m: 'Bg5+', ask: 'Your rook is behind the d2-bishop. Use both.', hint: 'Move the bishop so that both pieces give check.', why: 'A double check: blocking or capturing one attacker does not stop the other. The king must move.', wrong: { 'Ba5+': 'Also a double check, but the king escapes to e7 or e8. Take away more squares.' } },
          'Kc7',
          { m: 'Bd8#', ask: 'Finish.', hint: 'The bishop has one more jump along its diagonal.', why: 'The rook guards the bishop and the king has no squares. If the king had gone to e8, Rd8 would also be mate.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 c3 dxc3', side: 'w', bot: 1, moves: 12,
        brief: 'Go through your checks and captures. One check looks like it loses a bishop, but look two moves further for a second target.',
        goals: [{ t: 'motif', name: 'check', by: 3, text: 'Give a check within 3 moves' }, { t: 'castle', by: 8, text: 'Castle within 8 moves' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'gv-idea', name: 'Reading your opponent\'s idea',
      idea: 'After every move they make, ask: what does it threaten, and what did it leave behind?',
      points: ['A free pawn on move 4 is a question, not a gift.', 'Name the threat first, then choose your move.', 'Every move also gives something up. Check what it stopped defending.'],
      guided: {
        title: 'The Shilling trap, refused', side: 'w',
        intro: 'Black\'s third move leaves a pawn hanging on purpose. Players used to win shillings with it in cafés.',
        moves: [
          'e4', 'e5', 'Nf3', 'Nc6', 'Bc4', { m: 'Nd4', say: 'Black moves the knight again and leaves e5 undefended. Why would anyone do that?' },
          { m: 'Nxd4', ask: 'Taking e5 is what Black wants. Find a calm answer.', hint: 'If Nxe5, then ...Qg5 hits your knight and g2 at once. Remove the piece causing trouble.', why: 'The trap is gone. Black has moved a knight twice just to trade it.', also: ['O-O', 'c3', 'd3', 'Nc3'], wrong: { Nxe5: 'This is the trap. After ...Qg5 your knight and g2 both hang. Nxf7 fails to ...Qxg2 and Black soon mates.' } },
          'exd4',
          { m: 'O-O', ask: 'Carry on with sensible development.', hint: 'Safety first.', why: 'You are ahead in development with a safe king.', also: ['d3', 'c3', 'Qh5', 'Bb3'] },
          'Bc5', { m: 'd3', say: 'A quiet move that frees your bishop. Now watch what Black\'s next move stops defending.' }, 'Ne7',
          { m: 'Bxf7+', ask: 'What is loose in Black\'s camp? Use a check to reach it.', hint: 'The c5-bishop has no defender. Which queen check would also hit c5?', why: 'The king has to take, and your queen gets h5 with check.', also: ['Qh5'], wrong: { Qf3: 'A threat, but Black can castle and everything holds. A check gives no time for that.' } },
          'Kxf7',
          { m: 'Qh5+', ask: 'Continue.', hint: 'Check along the diagonal, with an eye along the fifth rank.', why: 'The queen checks the king and attacks the loose bishop at the same time.', also: ['Qf3+'] },
          'g6',
          { m: 'Qxc5', ask: 'Collect the reward.', hint: 'The piece you were aiming for.', why: 'You win the bishop back with an extra pawn, and Black\'s king can no longer castle.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 Bg5 h6 Bh4', side: 'b', bot: 2, moves: 13,
        brief: 'White\'s bishop pins your knight, and Nc3-d5 would add to the pressure. Before each move, say what White is threatening.',
        goals: [{ t: 'noblunder', text: 'Make no blunders' }, { t: 'edge', min: -0.7, text: 'Finish no worse than about level' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'gv-calc', name: 'Calculating three moves deep',
      idea: 'Follow one forcing line to the end before you look at the next.',
      points: ['Pick candidate moves first, then calculate each one once.', 'After each capture, picture the new board before going on.', 'Stop when the position is quiet, not when you are tired.'],
      guided: {
        title: 'Greco\'s attack, about 1620', side: 'w',
        intro: 'White gives up a rook and calculates to the end. These lines were written down four hundred years ago by Gioachino Greco.',
        moves: [
          'e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb4+',
          { m: 'Nc3', ask: 'Block the check. Is the e4-pawn poisoned?', hint: 'You can let Black take on e4 if you get to castle.', why: 'You offer a pawn for fast development. It is a gamble: Bd2 is sounder, but this is how you learn to calculate.', also: ['Bd2', 'Nbd2'] },
          'Nxe4',
          { m: 'O-O', ask: 'You are a pawn down. Count developed pieces, then choose.', hint: 'Unpin the knight and bring the rook closer to the e-file.', why: 'Black\'s king is still in the centre and the e-file is open.', wrong: { Qe2: 'It pins the knight, but Black plays ...d5 and is comfortable.' } },
          'Nxc3', 'bxc3', { m: 'Bxc3', say: 'Black is grabbing material while the king waits on e8. This is the moment to calculate.' },
          { m: 'Qb3', ask: 'Attack two things at once, even though your a1-rook hangs.', hint: 'One square hits both c3 and f7.', why: 'If Black takes the rook, Bxf7+ starts a decisive attack. (Ba3 is also strong.)', also: ['Ba3'] },
          'Bxa1',
          { m: 'Bxf7+', ask: 'Black took the rook. Start the attack.', hint: 'Push the king to f8, where it blocks its own rook.', why: 'The king loses the right to castle and the diagonals open.' },
          'Kf8',
          { m: 'Bg5', ask: 'Bring in the last bishop with a threat.', hint: 'Attack the queen.', why: 'Every move now carries a threat, so Black has no time to use the extra rook.', wrong: { 'Ba3+': 'Black blocks with ...d6 and gets time to breathe. Hit the queen instead.' } },
          'Ne7',
          { m: 'Ne5', ask: 'One piece is not attacking yet.', hint: 'The knight heads for the squares around the king.', why: 'Your queen, two bishops and knight are attacking. Black\'s pieces are at home.', also: ['Rxa1', 'Re1', 'Bh5'] },
          'Bxd4',
          { m: 'Bg6', ask: 'Look three moves ahead. What does your queen threaten if the f7-bishop moves?', hint: 'Clear the diagonal from b3 to f7 and threaten mate there.', why: 'The threat is Qf7 mate. Taking the bishop with the h-pawn allows Qf3+ and mate soon after.' },
          'd5',
          { m: 'Qf3+', ask: 'Black blocked one line. Use another.', hint: 'Check on the f-file.', why: 'The f-file is open too.' },
          'Bf5', 'Bxf5', 'Bxe5',
          { m: 'Be6+', ask: 'Open the f-file again, with check.', hint: 'Move the bishop out of your queen\'s way.', why: 'A discovered check from the queen. Black can only block.', wrong: { 'Bg6+': 'Also a discovered check, but it gives Black\'s king and pieces more room. Keep the bishop on the key diagonal.' } },
          'Bf6',
          { m: 'Bxf6', ask: 'Remove the last defender.', hint: 'Take the blocker.', why: 'If ...gxf6, then Qxf6+ leads to Qf7 mate. Your active pieces were worth more than a rook.' }
        ]
      },
      live: {
        start: '8/ppp3k1/8/PPP5/6K1/8/8/8 w - - 0 1', side: 'w', bot: 3, moves: 25,
        brief: 'Three pawns face three pawns and the kings are far away. One pawn sacrifice breaks through. Calculate it to the end before you start, then win the game.',
        goals: [{ t: 'promote', by: 6, text: 'Promote a pawn within 6 moves' }, { t: 'win', text: 'Give checkmate' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    }
  ]
});
