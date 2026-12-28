var GUIDES = globalThis.GUIDES = globalThis.GUIDES || [];
GUIDES.push({
  id: 'tactics', name: 'Tactics', piece: 'n',
  about: 'Spot the patterns that win material: forks, pins, discoveries and missing defenders.',
  lessons: [
    {
      id: 'ta-forks', name: 'Forks',
      idea: 'One move, two targets. Knights and queens do it best.',
      points: ['A knight forks squares of the same colour. Look for the king and queen on matching colours.', 'A sacrifice can pull the king onto a forking square.', 'Checks make the best forks, because the other target cannot run.'],
      guided: {
        title: 'The Fried Liver Attack', side: 'w',
        intro: 'In the Openings guide, Black avoided this line. Here is what happens when Black walks into it.',
        moves: [
          'e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6',
          { m: 'Ng5', ask: 'Attack f7 a second time.', hint: 'Bring the knight to join the bishop.', why: 'Two attackers, and only the king defends.', also: ['d3', 'd4', 'O-O', 'Nc3'] },
          'd5', 'exd5', { m: 'Nxd5', say: 'It looks natural, but f7 is weak again.' },
          { m: 'Nxf7', ask: 'Fork two heavy pieces.', hint: 'Which square attacks the queen and the rook together?', why: 'The knight hits d8 and h8, so the king has to take it.', also: ['d4', 'Qf3'] },
          'Kxf7',
          { m: 'Qf3+', ask: 'Now a second fork, with check.', hint: 'Attack the king and the d5-knight in one move.', why: 'To keep the knight, the king has to walk to e6.', wrong: { 'Bxd5+': 'This wins one piece back, but Black\'s queen recaptures and you have nothing left.' } },
          'Ke6',
          { m: 'Nc3', ask: 'The d5-knight is pinned. Add an attacker.', hint: 'Develop with pressure on d5.', why: 'Three pieces attack d5, and the king has to help defend it.', wrong: { 'Bxd5+': 'Too hasty. The pin will not go away, so bring more force first.' } },
          'Nb4',
          { m: 'O-O', ask: 'Black holds d5 for now. Bring up reserves.', hint: 'Your rook belongs on the open e- or f-file.', why: 'You are a piece down, but the rook joins in and your own king is safe. Black\'s king is not.', also: ['Bb3', 'd4'], wrong: { a3: 'Tempting, but ...Nxc2+ forks your king and rook. Get your king out of the way first.' } },
          'c6',
          { m: 'd4', ask: 'The black king is in the middle. Open the middle.', hint: 'Use a pawn to blast open the e-file.', why: 'If the d4-pawn is taken, Re1+ follows. Black must find several hard moves in a row, and at club level that rarely happens.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bc4', side: 'b', bot: 2, moves: 13,
        brief: 'White has set up a pawn fork for you. You can take on e4, because ...d5 hits two pieces afterwards. Work out the line first.',
        goals: [{ t: 'motif', name: 'fork', by: 6, text: 'Play a fork within 6 moves' }, { t: 'castle', by: 10, text: 'Castle within 10 moves' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'ta-pins', name: 'Pins and skewers',
      idea: 'A piece pinned to the king cannot move. A piece pinned to the queen only should not.',
      points: ['A pin to the king is absolute. A pin to anything else can be broken.', 'Attack a pinned piece again, ideally with a pawn.', 'Before you rely on a pin, check for a surprise check at the end.'],
      guided: {
        title: 'The Elephant Trap', side: 'b',
        intro: 'White thinks your f6-knight is pinned to the queen and helps himself to a pawn. You show why that kind of pin is not absolute.',
        moves: [
          'd4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5',
          { m: 'Nbd7', ask: 'Break the pressure on f6 and set a trap.', hint: 'Support the pinned knight with the other knight.', why: 'It looks passive, but it hides a trick on d5.', also: ['Be7', 'c6', 'Bb4', 'dxc4', 'c5'] },
          'cxd5',
          { m: 'exd5', ask: 'Recapture.', hint: 'Keep a pawn on d5 as bait.', why: 'The c8-bishop is freed too.', also: ['Nxd5'] },
          { m: 'Nxd5', say: 'White takes, believing the f6-knight cannot move because of the queen behind it.' },
          { m: 'Nxd5', ask: 'Is the pin real?', hint: 'If you lose the queen, do you have a check that wins one back?', why: 'You give up the queen on purpose. A bishop check gets it back with interest.', wrong: { Be7: 'Solid, but you would just be a pawn down. The pin can be broken.' } },
          'Bxd8',
          { m: 'Bb4+', ask: 'Now the point.', hint: 'Check. How many ways can White block?', why: 'White\'s only legal move is to put the queen in front.', wrong: { Kxd8: 'Then you are down a queen for two pieces. Check first.' } },
          'Qd2',
          { m: 'Bxd2+', ask: 'Take the queen the right way.', hint: 'Your bishop takes with check, and the d8-bishop is still trapped.', why: 'White\'s bishop on d8 is still attacked, so nothing runs away.', also: ['Kxd8'] },
          'Kxd2',
          { m: 'Kxd8', ask: 'Finish the count.', hint: 'One more white piece is hanging.', why: 'You are a full knight ahead. White trusted a pin that was not absolute.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O O-O', side: 'w', bot: 2, moves: 13,
        brief: 'Both sides have open lines for bishops, rooks and queens. Create a pin of your own, then pile up on it.',
        goals: [{ t: 'motif', name: 'pin', text: 'Create a pin or skewer' }, { t: 'edge', min: 0, text: 'Finish at least level' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'ta-discovered', name: 'Discovered attacks',
      idea: 'Move one piece to unveil another. The piece that moves can go almost anywhere.',
      points: ['Look for your own pieces standing in front of a queen, rook or bishop.', 'The best discoveries come with check.', 'If your queen lines up with an enemy piece, look at what stands between them.'],
      guided: {
        title: 'A trap in the Advance French', side: 'w',
        intro: 'Black counts attackers on d4 and thinks the pawn is free. The count is right, but a bishop is standing in front of your queen.',
        moves: [
          'e4', 'e6', 'd4', 'd5',
          { m: 'e5', ask: 'Gain space.', hint: 'Push past Black\'s d5-pawn.', why: 'You claim space on the kingside. Black will attack the base of your chain, d4.', also: ['Nc3', 'Nd2', 'exd5'] },
          'c5',
          { m: 'c3', ask: 'Black hits d4. Support it.', hint: 'Use a pawn.', why: 'You want a pawn to recapture on d4.', also: ['Nf3'] },
          'Nc6', 'Nf3', { m: 'Qb6', say: 'Now d4 has three attackers coming: c5-pawn, knight and queen.' },
          { m: 'Bd3', ask: 'Develop, and leave Black something to grab.', hint: 'Put the bishop on the d-file, between your queen and d4.', why: 'It looks like it blocks your queen\'s defence of d4. That is the bait.', also: ['a3', 'Be2'] },
          'cxd4', 'cxd4', 'Nxd4',
          { m: 'Nxd4', ask: 'Take back.', hint: 'Let the queen come to d4.', why: 'If the queen recaptures, it lands on the same file as yours.' },
          'Qxd4',
          { m: 'Bb5+', ask: 'What stands between the two queens? Move it with tempo.', hint: 'The bishop can leave the d-file with check.', why: 'Black must deal with the check, and your queen takes on d4 next.' },
          'Bd7',
          { m: 'Qxd4', ask: 'Collect.', hint: 'The line is open.', why: 'You win the queen for a bishop and a pawn. The bishop on d3 was hiding the threat the whole time.', also: ['Bxd7+'] }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nf6 Nxe5 Nxe4', side: 'w', bot: 2, moves: 13,
        brief: 'Black copied your moves in the Petroff. Put a piece behind your knight on the e-file and look for a discovery.',
        goals: [{ t: 'gain', n: 1, text: 'Win at least a pawn' }, { t: 'edge', min: 0.8, text: 'Finish with a clear edge' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'ta-defender', name: 'Removing the defender',
      idea: 'If a target is defended once, attack the defender.',
      points: ['Count attackers and defenders on every contested square.', 'Capture, chase, pin or distract the defender.', 'Do the captures in the order that leaves the opponent no useful in-between move.'],
      guided: {
        title: 'Tarrasch - Marco, Dresden 1892', side: 'w',
        intro: 'Black castles naturally and loses by force. Siegbert Tarrasch had published the whole line before the game.',
        moves: [
          'e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'd6', 'd4', 'Bd7', 'Nc3', 'Nf6', 'O-O', 'Be7',
          { m: 'Re1', ask: 'Protect e4, so that taking on e5 becomes a real threat.', hint: 'Use the rook.', why: 'With e4 safe, you threaten to trade on c6 and win e5.', also: ['Bxc6', 'dxe5', 'd5', 'Bg5', 'Be3', 'h3', 'a4', 'Qd3'] },
          { m: 'O-O', say: 'The natural move, and a mistake. Which piece defends e5?' },
          { m: 'Bxc6', ask: 'Remove the defender of e5.', hint: 'The c6-knight holds the centre together.', why: 'Without the knight, e5 depends on the d6-pawn alone.', also: ['d5', 'dxe5', 'a4'] },
          'Bxc6',
          { m: 'dxe5', ask: 'Open the d-file.', hint: 'Trade pawns before touching the knight.', why: 'After ...dxe5 the queens come off and Black\'s e5-pawn has no defender.', wrong: { Nxe5: 'You cannot take yet. The d6-pawn still guards e5.' } },
          'dxe5',
          { m: 'Qxd8', ask: 'Which capture comes first?', hint: 'Black\'s recapture will pull a rook away from f8.', why: 'With queens on, Nxe5 would allow ...Qxd1. Order matters.', wrong: { Nxe5: 'Black trades queens first, then takes on e4 with a comfortable game.' } },
          'Raxd8',
          { m: 'Nxe5', ask: 'Now win the pawn.', hint: 'It has no defenders left.', why: 'Black gets e4 back, but the position is full of pins.' },
          'Bxe4', 'Nxe4', { m: 'Nxe4', say: 'Black has equal material for now, but the pieces on the e-file are lined up against your rook.' },
          { m: 'Nd3', ask: 'Step back so your rook attacks e4. Which square also stops a trick?', hint: 'Black wants ...Bc5, hitting f2. Cover both c5 and f2.', why: 'The e4-knight is attacked, and Nd3 covers c5 and f2. The careless Nf3 allows ...Nxf2.', wrong: { Nf3: 'Natural, but it runs into ...Nxf2! and Black escapes.' } },
          'f5',
          { m: 'f3', ask: 'Attack the knight again.', hint: 'Use a pawn. The e7-bishop behind it has no defender.', why: 'When the knight moves, your rook takes on e7.' },
          { m: 'Bc5+', say: 'Black finds the only move that saves the bishop.' },
          { m: 'Nxc5', ask: 'Respond.', hint: 'This is why the knight went to d3.', why: 'You take with the knight and keep everything under control.', wrong: { Kh1: 'Then ...Nf2+ forks the king. Take the bishop.' } },
          'Nxc5',
          { m: 'Bg5', ask: 'Develop with a double purpose.', hint: 'Hit the d8-rook, then use e7.', why: 'After the rook moves, Be7 attacks the other rook and the c5-knight together. Black loses material and Marco soon resigned.' }
        ]
      },
      live: {
        start: 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Nc6 Qc2 a6', side: 'w', bot: 2, moves: 13,
        brief: 'Your queen and bishop aim at h7. Only one black piece guards it. Remove that defender and count what you win.',
        goals: [{ t: 'gain', n: 1, text: 'Win at least a pawn' }, { t: 'castle', by: 11, text: 'Castle within 11 moves' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    }
  ]
});
