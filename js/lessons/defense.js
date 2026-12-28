var GUIDES = globalThis.GUIDES = globalThis.GUIDES || [];
GUIDES.push({
  id: 'defense', name: 'Defense', piece: 'r',
  about: 'Stay calm under attack: stop the threat, trade the attackers, then hit back.',
  lessons: [
    {
      id: 'df-threats', name: 'Meeting threats',
      idea: 'Stop the threat with a move that also helps you.',
      points: ['Rank your answers: capture, block, defend, move away.', 'The best defence develops a piece or gains time.', 'An early queen is a target. Chase it while you develop.'],
      guided: {
        title: 'Refuting the early queen', side: 'b',
        intro: 'White goes for the four-move mate. You stop it with useful moves and end up attacking.',
        moves: [
          'e4', 'e5', { m: 'Qh5', say: 'White attacks e5. The bishop will come to c4 next, with mate on f7.' },
          { m: 'Nc6', ask: 'What is threatened right now?', hint: 'The queen can take e5 with check. Defend it by developing.', why: 'One threat at a time. The knight defends e5.', also: ['Nf6', 'd6'], wrong: { g6: 'This loses a rook: Qxe5+ hits the king and h8 together.' } },
          'Bc4',
          { m: 'g6', ask: 'Now mate on f7 is threatened. Stop it and gain time.', hint: 'Block the queen\'s path with a pawn that attacks it.', why: 'The queen has to move, and the bishop gets a good square on g7.', also: ['Qe7', 'Qf6'], wrong: { Nf6: 'This walks into Qxf7 mate.' } },
          { m: 'Qf3', say: 'White renews the mate threat on f7.' },
          { m: 'Nf6', ask: 'Block again, with development.', hint: 'Put a piece between the queen and f7.', why: 'You now lead in development, two knights to nothing useful for White.', also: ['Qf6', 'f5'] },
          'Qb3',
          { m: 'Nd4', ask: 'White attacks f7 a third time. Can you ignore it?', hint: 'A knight move can attack the queen, which is the only guard of c2.', why: 'The knight hits the queen. If she lets go of c2, ...Nxc2+ forks king and rook.', also: ['Qe7'] },
          'Bxf7+', 'Ke7', 'Qc4',
          { m: 'b5', ask: 'Black\'s king looks exposed, but whose pieces are in trouble?', hint: 'Chase the queen away from the f7-bishop.', why: 'The queen cannot guard both c2 and f7. White loses a piece.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 e5', side: 'b', bot: 2, moves: 13,
        brief: 'White\'s pawn attacks your knight. Moving it is possible, but there is an active answer in the centre. Then get castled.',
        goals: [{ t: 'castle', by: 8, text: 'Castle within 8 moves' }, { t: 'edge', min: -0.7, text: 'Finish no worse than about level' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'df-trade', name: 'Trading into safety',
      idea: 'If you are ahead and under pressure, give a little back to kill the attack.',
      points: ['Fewer attackers means less danger. Trade queens first.', 'Returning a pawn at the right moment is not losing it.', 'Extra material wins later. First survive.'],
      guided: {
        title: 'Defusing the Danish Gambit', side: 'b',
        intro: 'White gives two pawns for two raging bishops. You take them, hand them back, and reach a calm endgame.',
        moves: [
          'e4', 'e5', 'd4', 'exd4', 'c3',
          { m: 'dxc3', ask: 'Take the pawn, or decline?', hint: 'You can accept if you know how to give it back.', why: 'It is playable when you know the next moves.', also: ['d5', 'Nf6', 'Qe7', 'd6', 'Ne7'] },
          'Bc4',
          { m: 'cxb2', ask: 'Go all the way.', hint: 'Take the second pawn too.', why: 'Now White has two huge bishops, and you have a plan.', also: ['Nc6', 'd6', 'Nf6'] },
          { m: 'Bxb2', say: 'Both bishops aim at your kingside. Clinging to two pawns here is dangerous.' },
          { m: 'd5', ask: 'Give a pawn back to blunt one bishop.', hint: 'Strike in the centre and open your own bishops.', why: 'You break the c4-bishop\'s diagonal and free your pieces.', also: ['Bb4+', 'Nf6', 'd6', 'Nc6'], wrong: { Qg5: 'Bringing the queen out early only gives White targets.' } },
          'Bxd5',
          { m: 'Nf6', ask: 'Develop. Are you afraid of Bxf7+?', hint: 'Attack the d5-bishop. If White takes your queen, think of the check on b4.', why: 'You attack the bishop, and you have a clever answer to Bxf7+.', also: ['Nc6'] },
          'Bxf7+',
          { m: 'Kxf7', ask: 'White wins your queen after this. Take anyway?', hint: 'Remember the Elephant Trap.', why: 'White\'s queen will have to give itself up too.' },
          'Qxd8',
          { m: 'Bb4+', ask: 'Get the queen back.', hint: 'A bishop check, just like before.', why: 'The rook on h8 now attacks the queen, and White is in check.' },
          'Qd2', 'Bxd2+', 'Nxd2',
          { m: 'c5', ask: 'The queens are gone. What is your long-term advantage?', hint: 'You have more pawns on one side. Get them moving.', why: 'You have a queenside pawn majority and no worries about your king. The attack is over.', also: ['Re8', 'Rd8', 'Nc6', 'c6'] }
        ]
      },
      live: {
        start: 'e4 e5 d4 exd4 c3 dxc3 Nxc3', side: 'b', bot: 2, moves: 15,
        brief: 'You are a pawn up and White has open lines. Develop solidly, trade pieces when you can and get the queens off.',
        goals: [{ t: 'queensOff', text: 'Trade queens' }, { t: 'edge', min: 0, text: 'Finish at least level' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'df-counter', name: 'Counterattack',
      idea: 'When the opponent attacks too early, open the centre against their king.',
      points: ['An attack that starts before castling can be turned around.', 'Lines matter more than pawns when their king is on e1.', 'Checks that bring new pieces keep the initiative.'],
      guided: {
        title: 'Schulten - Morphy, New York 1857', side: 'b',
        intro: 'White opens with the King\'s Gambit, planning to attack. Morphy, playing Black, gives pawns to open the e-file and gets there first.',
        moves: [
          'e4', 'e5', 'f4',
          { m: 'd5', ask: 'White offers a pawn for an attack. Refuse to be the defender.', hint: 'Make a counter-offer in the centre.', why: 'You open lines while White\'s king is weakened by f4.', also: ['exf4', 'Nc6', 'Bc5', 'd6'] },
          'exd5',
          { m: 'e4', ask: 'Cramp White\'s kingside.', hint: 'Push past f4 so that the pawn takes f3 from the knight.', why: 'White\'s knight loses f3 and the kingside is hard to develop.', also: ['exf4', 'c6', 'Qxd5'] },
          'Nc3', 'Nf6', 'd3', 'Bb4', 'Bd2',
          { m: 'e3', ask: 'White wants to dissolve your pawn. Use it first.', hint: 'Give it up to open the e-file.', why: 'A pawn for an open line at the king.', also: ['O-O'] },
          'Bxe3',
          { m: 'O-O', ask: 'Get your rook ready.', hint: 'Your king leaves the e-file and your rook arrives.', why: 'Every move now gains time against the king on e1.', also: ['Nxd5'] },
          'Bd2', 'Bxc3', 'bxc3',
          { m: 'Re8+', ask: 'Open the attack.', hint: 'Use the e-file.', why: 'White has to block with a piece that then becomes pinned.' },
          'Be2',
          { m: 'Bg4', ask: 'Pile up on the pinned piece.', hint: 'Attack e2 again.', why: 'Rook and bishop both hit e2.', also: ['Nxd5'] },
          'c4',
          { m: 'c6', ask: 'White holds on to extra pawns. Open more lines.', hint: 'Offer another one to free your knight.', why: 'You get the c6-square for the knight.', also: ['b5', 'Qe7'] },
          'dxc6', 'Nxc6', { m: 'Kf1', say: 'White steps out of the pin at last. Look at the e2-square again.' },
          { m: 'Rxe2', ask: 'Break through before White frees himself.', hint: 'Remove the piece that shields the queen and king.', why: 'The knight is about to land on d4 with great force.', wrong: { 'Bxe2+': 'White takes back with the knight and survives. The rook capture keeps the bishop\'s pin alive.' } },
          'Nxe2',
          { m: 'Nd4', ask: 'Add another attacker to e2.', hint: 'The c6-knight joins in.', why: 'e2 is attacked twice and pinned to the queen on d1.', wrong: { 'Bxe2+': 'That releases the pin too early. Add force first.' } },
          'Qb1',
          { m: 'Bxe2+', ask: 'Carry on with check.', hint: 'Take on e2.', why: 'The king has to go out for a walk.', also: ['Nxe2'] },
          'Kf2',
          { m: 'Ng4+', ask: 'Bring the last knight.', hint: 'Another check, closer to the king.', why: 'All your pieces attack while White\'s rooks sit in the corners.' },
          'Kg1',
          { m: 'Nf3+', ask: 'Morphy finds the finish. Open the d-file for your queen.', hint: 'Sacrifice the d4-knight with check.', why: 'After gxf3, the queen arrives on d4 with check and mate follows.' },
          'gxf3', 'Qd4+', 'Kg2', { m: 'Qf2+', say: 'Mate comes in a few more moves. The player who prepared to attack never got to make a threat.' }
        ]
      },
      live: {
        start: 'e4 e5 f4', side: 'b', bot: 2, moves: 14,
        brief: 'White wants an attack. You choose how to answer: take the pawn, or strike back with ...d5. Whatever you pick, open the centre and castle.',
        goals: [{ t: 'castle', by: 9, text: 'Castle within 9 moves' }, { t: 'motif', name: 'check', text: 'Give at least one check' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'df-save', name: 'Saving worse positions',
      idea: 'When you are losing, look for perpetual check, stalemate and complications.',
      points: ['Do not play normal moves in a lost position. Set problems.', 'A queen near an open king can often check forever.', 'Material does not matter if they never get a free move.'],
      guided: {
        title: 'The perpetual', side: 'w',
        start: '6k1/pp4p1/3p4/8/3p3R/7P/rq4P1/3Q3K w - - 0 1',
        intro: 'You are three pawns down and Black threatens mate on g2. But look at the black king: it has just one pawn in front of it.',
        moves: [
          { m: 'Rh8+', ask: 'Find a way to reach the king, whatever it costs.', hint: 'Your queen would like to arrive on h5 with check. What if the king stood on h8?', why: 'The king has to take, and your queen comes in with check.', also: ['Qg4'], wrong: { Qxd4: 'That lets Black play ...Qxg2 mate. You need checks, or a guard on g2.' } },
          'Kxh8',
          { m: 'Qh5+', ask: 'Follow up.', hint: 'Check on the open h-file.', why: 'The king has only one square.' },
          'Kg8',
          { m: 'Qe8+', ask: 'Keep checking.', hint: 'Go to the back rank.', why: 'Black has nothing to put in between, so the king must return to h7.' },
          'Kh7',
          { m: 'Qh5+', ask: 'Can Black ever escape?', hint: 'Go back to where you came from.', why: 'The king only has g8 and h7. The same position will come up a third time and the game is drawn.' },
          'Kg8', { m: 'Qe8+', say: 'You are a rook and three pawns down, and it is a draw. When you are losing, always look at how safe their king really is.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 d6 O-O Bb6', side: 'w', bot: 1, moves: 15,
        brief: 'You are a pawn down. Do not trade queens: keep pieces on, open lines and make Black solve problems.',
        goals: [{ t: 'motif', name: 'fork', text: 'Create a double attack' }, { t: 'edge', min: 0, text: 'Finish at least level' }, { t: 'errors', max: 2, text: 'Make no more than 2 mistakes' }]
      }
    }
  ]
});
