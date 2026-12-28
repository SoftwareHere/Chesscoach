var GUIDES = globalThis.GUIDES = globalThis.GUIDES || [];
GUIDES.push({
  id: 'endgames', name: 'Endgames', piece: 'k',
  about: 'Turn a small advantage into a win, and save the ones that look lost.',
  lessons: [
    {
      id: 'eg-pawn', name: 'King and pawn',
      idea: 'The king goes first. The pawn follows.',
      points: ['Get your king in front of the pawn, not behind it.', 'Two ranks ahead of the pawn is almost always a win.', 'Save spare pawn moves. They let you pass the turn.'],
      guided: {
        title: 'Leading the way', side: 'w', start: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',
        intro: 'One pawn against a bare king. Push it at once and it is a draw. Walk the king up first and it wins.',
        moves: [
          { m: 'Kf2', ask: 'Pawn or king?', hint: 'The king needs to get in front of the pawn.', why: 'The king starts its walk. Kd2 is just as good.', also: ['Kd2'], wrong: { e4: 'Now the pawn runs ahead of its king, and Black holds the draw by blocking it.', e3: 'It spends a spare move you will need later. King first.' } },
          'Ke7',
          { m: 'Ke3', ask: 'Keep going.', hint: 'Up the board, in front of the pawn.', why: 'The king leads.', also: ['Kf3', 'Kg3'] },
          'Ke6',
          { m: 'Ke4', ask: 'The kings are about to meet. Which square matters?', hint: 'Stand face to face, with one square between you, and Black to move.', why: 'This is the opposition. Black has to step aside.', also: ['Kd4', 'Kf4'] },
          'Kd6',
          { m: 'Kf5', ask: 'Black stepped to one side. Where do you go?', hint: 'Go forward on the other side.', why: 'You go around the defender and gain a rank.', also: ['Kd4', 'Kf4'] },
          'Ke7',
          { m: 'Ke5', ask: 'Take the opposition again.', hint: 'Face the black king.', why: 'Same idea, one rank higher.', also: ['Ke4', 'Kf4', 'e3'], wrong: { e4: 'Too early. Black answers ...Kf7, takes the opposition and holds the draw.' } },
          'Kf7',
          { m: 'Kd6', ask: 'And again.', hint: 'Go around on the free side.', why: 'Once your king reaches the sixth rank ahead of the pawn, the win is certain.', also: ['e3', 'Kf5', 'Kd5'], wrong: { e4: 'Too early: Black faces your king with ...Ke7 and holds the draw. King first.' } },
          'Ke8',
          { m: 'Ke6', ask: 'Face the king once more.', hint: 'Sixth rank, in front of the pawn.', why: 'With your king here the pawn wins no matter whose turn it is.', also: ['e4', 'e3'] },
          'Kf8',
          { m: 'e4', say: 'Now it is time for the pawn. It walks up behind its king.' }, 'Ke8', 'e5', 'Kd8',
          { m: 'Kf7', ask: 'Clear the path for the pawn.', hint: 'Step off the e-file and keep control of the e8-square.', why: 'From f7 the king guards e6, e7 and e8.' },
          'Kd7', 'e6+', 'Kd6', 'e7', 'Kd7',
          { m: 'e8=Q+', ask: 'Finish the journey.', hint: 'One more step.', why: 'A new queen. Remember the order: king first, pawn second.' }
        ]
      },
      live: {
        start: '8/5pk1/6p1/8/8/1P4P1/5PK1/8 w - - 0 1', side: 'w', bot: 3, moves: 40,
        brief: 'You have a passed pawn far from the kings. Use it as a decoy: if Black\'s king chases it, yours takes the kingside pawns.',
        goals: [{ t: 'promote', text: 'Promote a pawn' }, { t: 'win', text: 'Give checkmate' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'eg-opposition', name: 'The opposition',
      idea: 'When the kings face each other, the one who must move gives way.',
      points: ['Defending: step straight back, then face the king when it comes forward.', 'Attacking: keep a spare pawn move so you can hand over the turn.', 'One wrong king move changes a draw into a loss, so count before you touch.'],
      guided: {
        title: 'Holding the draw', side: 'b', start: '8/4k3/8/3KP3/8/8/8/8 b - - 0 1',
        intro: 'You are the defender. White has an extra pawn, but its king is beside the pawn and not in front of it. Every move here is exact.',
        moves: [
          { m: 'Kd7', ask: 'Where should your king stand?', hint: 'Do not let White\'s king reach d6.', why: 'You face the king and stay near the pawn. Every other move loses.', wrong: { Kf7: 'White plays Kd6 and gets in front of the pawn.', Kd8: 'White plays Kd6 and takes the opposition.', Ke8: 'White answers Ke6 and wins the race for the key squares.' } },
          'e6+',
          { m: 'Ke7', ask: 'Check. Stay in contact.', hint: 'Block the pawn.', why: 'You stand right in front of it.', also: ['Ke8'], wrong: { Kd8: 'White plays Kd6 and the pawn goes through.', Kc7: 'Too far from the promotion square. White plays Ke5 and gets in.' } },
          'Ke5',
          { m: 'Ke8', ask: 'This is the critical moment. Only one square draws.', hint: 'Go straight back, so that you can face White\'s king whichever way it comes.', why: 'If Kd6, you answer ...Kd8. If Kf6, you answer ...Kf8. Any other retreat loses.', wrong: { Kd8: 'White plays Kd6. You are facing each other with you to move, and that loses.', Kf8: 'White plays Kf6. You are facing each other with you to move, and that loses.' } },
          'Kd6',
          { m: 'Kd8', ask: 'White came forward. Answer.', hint: 'Face the king.', why: 'You have the opposition, and White has run out of useful moves.', wrong: { Kf8: 'Then Kd7 escorts the pawn home.' } },
          'e7+',
          { m: 'Ke8', ask: 'Only one move, but see why it draws.', hint: 'Block the pawn.', why: 'White must either give up the pawn or stalemate you.' },
          { m: 'Ke6', say: 'Stalemate. Remember it: straight back, then face the king.' }
        ]
      },
      live: {
        start: '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1', side: 'w', bot: 3, moves: 30,
        brief: 'Now you are the one pushing for a win. The kings face each other and it is your move, so you need to hand the turn to Black. How?',
        goals: [{ t: 'promote', text: 'Promote the pawn' }, { t: 'win', text: 'Give checkmate' }, { t: 'errors', max: 0, text: 'Make no mistakes' }]
      }
    },
    {
      id: 'eg-rook', name: 'Rook endings: the bridge',
      idea: 'Use your rook on the fourth rank to shelter your king from checks.',
      points: ['This is the Lucena position, the most important win in rook endings.', 'Cut the enemy king off by at least one file.', 'Rook to the fourth rank, king out, rook blocks the checks.'],
      guided: {
        title: 'Building the bridge', side: 'w', start: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
        intro: 'Your king sits in front of its own pawn and Black\'s rook controls the way out. There is a method that always works.',
        moves: [
          { m: 'Rd1+', ask: 'First, push Black\'s king further away.', hint: 'Check on the d-file.', why: 'The king has to go to the e-file. That gives your own king room.', also: ['Rc4', 'Rb1', 'Rc3'] },
          'Ke7',
          { m: 'Rd4', ask: 'If your king comes out now, Black checks it forever. Prepare a shelter.', hint: 'The fourth rank is the magic one.', why: 'The rook will come across to block the checks. This is the bridge.', also: ['Rd5'] },
          'Ra1',
          { m: 'Kc7', ask: 'Now the king can come out.', hint: 'Step off the b-file.', why: 'The pawn threatens to promote, so Black has to give checks.' },
          'Rc1+',
          { m: 'Kb6', ask: 'Step toward the checking rook, next to the pawn.', hint: 'Stay close enough to protect b7.', why: 'You protect the pawn and get closer to your rook\'s rank.' },
          'Rb1+',
          { m: 'Kc6', ask: 'Keep moving down.', hint: 'Go on protecting the pawn.', why: 'Black gets one more check.', also: ['Kc7', 'Ka7', 'Ka6'] },
          'Rc1+',
          { m: 'Kb5', ask: 'One more step.', hint: 'Next to your rook\'s rank.', why: 'After the next check, your rook can block.' },
          'Rb1+',
          { m: 'Rb4', ask: 'Complete the bridge.', hint: 'Put the rook in the way.', why: 'The checks are over and the pawn promotes. Nothing can stop it.' }
        ]
      },
      live: {
        start: '1r6/5pk1/6p1/1P5p/7P/6P1/1R3PK1/8 w - - 0 1', side: 'w', bot: 3, moves: 40,
        brief: 'Your rook is behind your passed pawn, where it belongs. Black\'s rook is stuck in front of it. Bring your king and win.',
        goals: [{ t: 'promote', text: 'Promote a pawn' }, { t: 'edge', min: 3, text: 'Finish with a winning position' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    },
    {
      id: 'eg-convert', name: 'Converting an extra piece',
      idea: 'Ahead in material? Trade pieces, keep pawns, and stop their activity.',
      points: ['Every piece trade makes your extra piece count for more.', 'Improve your worst piece before you force matters.', 'Give material back if it leads to a simple win.'],
      guided: {
        title: 'Simple chess', side: 'w', start: '2r2rk1/pp3ppp/2n5/3p4/3P4/3BPN2/PP3PPP/2R2RK1 w - - 0 1',
        intro: 'You are a bishop up. There is no need for fireworks. Take the open file, attack a weak point, then trade everything.',
        moves: [
          { m: 'Bf5', ask: 'Fight for the open c-file.', hint: 'Attack the rook that holds it.', why: 'The rook must leave the c8-square, and your own rook gets more room.', also: ['Kh1', 'g4', 'a3', 'Bb1', 'g3', 'h3'] },
          'Rc7',
          { m: 'Rc5', ask: 'Use the file.', hint: 'Put a rook where it also attacks something.', why: 'It hits d5 and makes room for the other rook.', also: ['a3', 'g3', 'Rc3', 'h4', 'h3', 'Rc2', 'g4', 'Ne5'] },
          'Rd8',
          { m: 'Rfc1', ask: 'Double up.', hint: 'The other rook is still at home.', why: 'Two rooks on one file put real pressure on c6.', also: ['b4', 'a3', 'g4', 'g3', 'h4', 'h3', 'Ne5'] },
          'g6', { m: 'Bd3', say: 'The bishop steps back. From d3 it supports the next plan: b4-b5, hitting the c6-knight.' }, 'a6',
          { m: 'b4', ask: 'What holds Black together? Attack it.', hint: 'Your b-pawn can chase the knight.', why: 'b5 is coming, and the knight has no good squares.', also: ['a3', 'a4', 'h4', 'g4', 'h3', 'g3', 'Ne5'] },
          'Kg7',
          { m: 'b5', ask: 'Go ahead.', hint: 'Attack the knight.', why: 'Three pieces will bear down on c6.', also: ['a3', 'a4'] },
          'axb5', 'Bxb5', 'Rdd7',
          { m: 'Bxc6', ask: 'Cash in. Which trade clears the board and wins a pawn?', hint: 'Start with the piece that is worth the least.', why: 'You trade minor pieces, and a pair of rooks will follow.' },
          'bxc6',
          { m: 'Rxc6', ask: 'Keep trading.', hint: 'The c6-pawn is attacked twice.', why: 'You win a pawn, and Black cannot avoid losing the file.' },
          'Rxc6', { m: 'Rxc6', say: 'A knight and a pawn up with one pair of rooks left. No tricks and no risk. Now push your a-pawn and use your king.' }
        ]
      },
      live: {
        start: 'r1b2rk1/pp3ppp/2p2n2/3p4/3P4/2NBPN2/PP3PPP/R4RK1 w - - 0 1', side: 'w', bot: 2, moves: 30,
        brief: 'You are a knight up. Trade pieces at every fair chance, keep your pawns, and leave Black with nothing to hope for.',
        goals: [{ t: 'trade', n: 3, text: 'Trade off 3 of Black\'s pieces' }, { t: 'edge', min: 4, text: 'Finish with a winning position' }, { t: 'errors', max: 1, text: 'Make no more than 1 mistake' }]
      }
    }
  ]
});
