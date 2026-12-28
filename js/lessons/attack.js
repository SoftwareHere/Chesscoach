var GUIDES = globalThis.GUIDES = globalThis.GUIDES || [];
GUIDES.push({
  id: 'attack', name: 'Attack', piece: 'q',
  about: 'Turn better development into a direct attack on the king, and know when it is sound.',
  lessons: [
    {
      id: 'at-uncastled', name: 'The uncastled king',
      idea: 'When their king is stuck in the centre, open lines and bring every piece.',
      points: ['Development counts for more than pawns in an open position.', 'Trade or sacrifice the pieces that hold the centre closed.', 'Add new attackers instead of repeating moves with old ones.'],
      guided: {
        title: 'Morphy at the Opera, Paris 1858', side: 'w',
        intro: 'Paul Morphy played this in a box at the Paris Opera against the Duke of Brunswick and Count Isouard. Every move brings a piece out or opens a line.',
        moves: [
          'e4', 'e5', 'Nf3', 'd6', 'd4', { m: 'Bg4', say: 'Black pins the knight instead of defending e5 with a piece.' },
          { m: 'dxe5', ask: 'Use the pin\'s weakness.', hint: 'Open the centre so that Black has to give up the bishop.', why: 'If Black takes back on e5 right away, Qxd8+ removes the pin and e5 falls.', also: ['Be3', 'Nc3', 'Bc4'] },
          'Bxf3', 'Qxf3', 'dxe5',
          { m: 'Bc4', ask: 'Develop with a threat.', hint: 'Your queen already points at f7.', why: 'You threaten mate on f7.', also: ['Qb3'] },
          'Nf6',
          { m: 'Qb3', ask: 'Make a double threat.', hint: 'One queen move hits f7 and b7.', why: 'Black cannot defend both comfortably.' },
          'Qe7',
          { m: 'Nc3', ask: 'You could win a pawn on b7, but Black would trade queens. What did Morphy prefer?', hint: 'Keep developing.', why: 'Qxb7 is good as well, but ...Qb4+ trades queens. Morphy kept the attack.', also: ['Qxb7', 'Bg5', 'O-O'] },
          'c6',
          { m: 'Bg5', ask: 'Bring the last minor piece out.', hint: 'Pin something.', why: 'Black is tied up. The queen on e7 blocks the f8-bishop.', also: ['O-O', 'Be3', 'a4'] },
          { m: 'b5', say: 'Black tries to push you back. Count who has more pieces in play.' },
          { m: 'Nxb5', ask: 'Do you retreat?', hint: 'A knight for two pawns opens the way to e8.', why: 'The king loses its pawn cover, and your bishop comes in with check.', also: ['Be2'] },
          'cxb5', 'Bxb5+', 'Nbd7',
          { m: 'O-O-O', ask: 'The d7-knight is pinned. Which move adds an attacker at once?', hint: 'One move brings a rook to the d-file.', why: 'King safe, rook on d7\'s file.', also: ['Rd1'] },
          'Rd8',
          { m: 'Rxd7', ask: 'Keep the pressure on before Black untangles.', hint: 'Give up a rook for the knight, because another rook is ready.', why: 'Black\'s defenders disappear one by one.' },
          'Rxd7',
          { m: 'Rd1', ask: 'Your turn to use the reserve.', hint: 'The only piece that has not moved yet.', why: 'Every white piece is attacking. Black\'s f8-bishop and h8-rook have never moved.' },
          { m: 'Qe6', say: 'Black offers a queen trade to survive.' },
          { m: 'Bxd7+', ask: 'There is a mate in three. Clear the way.', hint: 'Make the knight on f6 capture, so that it leaves its post.', why: 'After the knight takes, the b8-square is weak.', also: ['Qxe6+'] },
          'Nxd7',
          { m: 'Qb8+', ask: 'The famous move.', hint: 'Force the knight off the d-file.', why: 'The knight has to take, and d8 is open.' },
          'Nxb8',
          { m: 'Rd8#', ask: 'Finish with your last two pieces.', hint: 'The bishop on g5 helps.', why: 'A rook and a bishop mate, while most of Black\'s army watches from its starting squares.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 d6 Bc4 Nf6', side: 'w', bot: 2, moves: 13,
        brief: 'You gave a pawn for open lines. Black still needs two moves to castle, so develop with threats and keep the centre open.',
        goals: [{ t: 'castle', by: 4, text: 'Castle within 4 moves' }, { t: 'develop', n: 4, by: 7, text: 'Have all four knights and bishops off their starting squares by move 7' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'at-h7', name: 'The h7 sacrifice',
      idea: 'Bishop takes h7, knight to g5, queen to h5. Check the conditions before you start.',
      points: ['You need a bishop on the b1-h7 diagonal, a knight that reaches g5, and a queen that reaches h5.', 'It works best when no black knight can reach f6 or f8.', 'Always calculate both king moves after Ng5+: back to g8 and out to g6.'],
      guided: {
        title: 'The Greek gift', side: 'w',
        intro: 'A pattern known since the 1600s. Black castles into it, because the pawn on e5 keeps knights away from f6.',
        moves: [
          'e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6',
          { m: 'e5', ask: 'Gain space and move a defender.', hint: 'Push the knight off f6.', why: 'A knight on f6 guards h7. Now it has to leave.', also: ['Bg5', 'exd5'] },
          'Nfd7', 'Nf3', 'c5', 'dxc5', 'Nc6', 'Bf4', 'Bxc5',
          { m: 'Bd3', ask: 'Point your bishop at the kingside.', hint: 'The b1-h7 diagonal is open.', why: 'It looks like plain development, and it sets a trap.', also: ['Qd2', 'Be2', 'a3'] },
          { m: 'O-O', say: 'Black castles. Go through the checklist: bishop on d3, knight to g5, queen to h5, and no knight able to reach f6.' },
          { m: 'Bxh7+', ask: 'All the conditions are met.', hint: 'Start with the sacrifice.', why: 'It drags the king out to where your knight and queen arrive with tempo.' },
          'Kxh7',
          { m: 'Ng5+', ask: 'Second step.', hint: 'Bring the knight with check.', why: 'The knight opens the queen\'s path to h5.' },
          { m: 'Kg8', say: 'The other try, ...Kg6, exposes the king to a queen check on g4 or d3.' },
          { m: 'Qh5', ask: 'Third step.', hint: 'Threaten mate on h7.', why: 'Mate on h7 is threatened, and only moving the rook gives the king air.' },
          'Re8',
          { m: 'Qxf7+', ask: 'Be careful here. Which check keeps the king in the net?', hint: 'If you check on h7 at once, the king runs through f8. Take away a pawn first.', why: 'Taking f7 removes a shelter pawn and drives the king back to h8.', wrong: { 'Qh7+': 'The king runs to f8 and Black can fight on. Taking f7 first is much stronger.' } },
          'Kh8',
          { m: 'Qh5+', ask: 'Return with check.', hint: 'Go back to the h-file.', why: 'The king must go to g8 again, and this time f7 is open to your pieces.' },
          'Kg8', 'Qh7+', 'Kf8', 'Qh8+', 'Ke7',
          { m: 'Qxg7#', ask: 'Finish it.', hint: 'The knight on g5 covers e6 and f7.', why: 'The black pieces around their own king block its escape.' }
        ]
      },
      live: {
        start: 'rnbq1rk1/pp2bppp/4p3/2ppP3/3P3P/2PB1N2/PP3PP1/RNBQK2R w KQ - 0 1', side: 'w', bot: 2, moves: 12,
        brief: 'The e7-bishop guards g5, but your h-pawn changes that: if Black takes on g5, the h-file opens. Is the sacrifice sound here?',
        goals: [{ t: 'motif', name: 'check', by: 3, text: 'Give a check within 3 moves' }, { t: 'edge', min: 3, text: 'Finish with a winning position' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'at-opposite', name: 'Opposite-side castling',
      idea: 'When kings castle on opposite sides, the faster pawn storm wins.',
      points: ['You can push the pawns in front of their king without exposing your own.', 'Trade the bishop that defends their king.', 'Give a pawn to open a file. Time matters more than material.'],
      guided: {
        title: 'Storming the Dragon', side: 'w',
        intro: 'In the Yugoslav Attack against the Sicilian Dragon, both sides race. White opens the h-file and trades the g7-bishop.',
        moves: [
          'e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', { m: 'g6', say: 'The Dragon. The bishop on g7 will be Black\'s best defender and best attacker.' },
          'Be3', 'Bg7',
          { m: 'f3', ask: 'Prepare the setup. Which small move holds e4 and stops ...Ng4?', hint: 'A pawn move that also supports g4 later.', why: 'It keeps the e3-bishop safe from ...Ng4 and prepares a pawn storm.', also: ['Be2', 'Bc4', 'h3'] },
          'O-O',
          { m: 'Qd2', ask: 'Line up against the g7-bishop.', hint: 'Queen behind bishop.', why: 'You plan Bh6 to trade the key defender, and you clear the way to castle long.', also: ['Bc4', 'Qe2'] },
          'Nc6', 'Bc4', 'Bd7',
          { m: 'O-O-O', ask: 'Where does your king go?', hint: 'Your g- and h-pawns are about to run.', why: 'With the king on the queenside, your kingside pawns are free to attack.', also: ['h4', 'Bb3'], wrong: { 'O-O': 'Then pushing your g- and h-pawns would expose your own king.' } },
          'Rc8', { m: 'Bb3', say: 'The bishop leaves c4 before it is hit. From b3 it also covers c2.' }, 'Ne5',
          { m: 'h4', ask: 'Start the storm.', hint: 'Which pawn can open the file toward h8?', why: 'You want h5 and an open h-file for the rook.', also: ['Kb1', 'g4', 'Bg5', 'Bh6'] },
          'Nc4', 'Bxc4', 'Rxc4',
          { m: 'h5', ask: 'Do not slow down.', hint: 'Offer the pawn to open the file.', why: 'If Black takes, the h-file opens and g4 gains time on the knight.', also: ['g4', 'Kb1', 'Nb3'] },
          'Nxh5',
          { m: 'g4', ask: 'Chase the knight.', hint: 'Another pawn move with tempo.', why: 'The knight goes back, and you have an open h-file for one pawn.' },
          'Nf6',
          { m: 'Bh6', ask: 'Now trade the defender.', hint: 'Your queen backs up the bishop on the c1-h6 diagonal.', why: 'Without the g7-bishop, the dark squares around the king fall apart.', also: ['Nd5', 'Nde2', 'Kb1', 'Nb3', 'e5'] },
          { m: 'Nxe4', say: 'Black hits back in the centre, hoping to open your king first.' },
          { m: 'Qe3', ask: 'Both your queen and knight are attacked. Stay calm.', hint: 'Move the queen where it still eyes h6 and attacks the knight.', why: 'The queen keeps its grip on h6 and hits e4. Black gives up a rook for a knight to survive.' },
          'Rxc3', { m: 'bxc3', say: 'You have won a rook for a knight and two pawns, and the h-file is yours. The attack goes on with Bxg7 and the rooks on the h-file.' }
        ]
      },
      live: {
        start: 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 O-O Qd2 Nd7', side: 'w', bot: 2, moves: 14,
        brief: 'Black has castled short. Castle long, then send your kingside pawns forward before Black gets going on the other side.',
        goals: [{ t: 'castle', by: 3, long: true, text: 'Castle queenside within 3 moves' }, { t: 'pawnTo', files: 'gh', rank: 5, by: 13, text: 'Get a g- or h-pawn to the 5th rank by move 13' }, { t: 'errors', max: 2, text: 'Make no more than 2 mistakes' }]
      }
    },
    {
      id: 'at-everyone', name: 'Bringing in every piece',
      idea: 'An attack needs more attackers than there are defenders. Lift a rook if you are short.',
      points: ['Count: attackers near the king against defenders near the king.', 'A rook can join through the third rank.', 'If the attack runs dry, look for a fork at the end to cash in.'],
      guided: {
        title: 'Lasker - Bauer, Amsterdam 1889', side: 'w',
        start: 'f4 d5 e3 Nf6 b3 e6 Bb2 Be7 Bd3 b6 Nf3 Bb7 Nc3 Nbd7 O-O O-O Ne2 c5 Ng3 Qc7 Ne5 Nxe5 Bxe5 Qc6 Qe2 a6',
        intro: 'Emanuel Lasker, later world champion, sacrifices both bishops to strip the king. The third rank decides it.',
        moves: [
          { m: 'Nh5', ask: 'Both bishops aim at the king. Remove its best defender.', hint: 'The knight on f6 guards h7 and h5.', why: 'If Black trades on h5, your queen recaptures toward the king.', also: ['Bxf6', 'a4', 'Rf3'] },
          'Nxh5',
          { m: 'Bxh7+', ask: 'Taking back on h5 at once lets Black defend with ...f5. What comes first?', hint: 'Give a check on a familiar square.', why: 'The king comes out, and your queen arrives with check.', also: ['Qxh5'] },
          'Kxh7', 'Qxh5+', 'Kg8',
          { m: 'Bxg7', ask: 'One bishop is not enough. What about the other one?', hint: 'Strip the last pawn in front of the king.', why: 'The king has no pawns left in front of it. Black cannot decline either, because Qh8 mate is threatened.' },
          'Kxg7',
          { m: 'Qg4+', ask: 'Do not let the king run to the centre.', hint: 'Check along the g-file so that f6 is not possible.', why: 'The king must go to the h-file, since ...Kf6 allows Qg5 mate.' },
          'Kh7',
          { m: 'Rf3', ask: 'You need one more attacker.', hint: 'Use the third rank.', why: 'You threaten Rh3+, with mate to follow. The rook lift is the point of the attack.' },
          { m: 'e5', say: 'The only defence: Black opens a path for the queen to h6.' },
          { m: 'Rh3+', ask: 'Carry on.', hint: 'Force the queen to block.', why: 'Black must give up the queen for the rook.' },
          'Qh6', 'Rxh6+', 'Kxh6',
          { m: 'Qd7', ask: 'The attack is over. Count the material, then find the move that decides.', hint: 'Two black bishops have no defenders.', why: 'The queen forks both bishops. After Qxb7, Black\'s two rooks and bishop cannot hold against your queen, rook and extra pawns.' }
        ]
      },
      live: {
        start: 'd4 d5 e3 Nf6 Bd3 e6 f4 Be7 Nf3 O-O O-O b6 Ne5 Bb7 Nd2 c5 c3 Nc6', side: 'w', bot: 2, moves: 14,
        brief: 'You have a Stonewall setup: the knight on e5 and the bishop on d3 are ready. Bring a rook to the third rank and the queen toward the king.',
        goals: [{ t: 'pieceTo', piece: 'r', files: 'efgh', rank: 3, by: 10, text: 'Lift a rook to the 3rd rank by move 10' }, { t: 'edge', min: 0, text: 'Finish at least level' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    }
  ]
});
