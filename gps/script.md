# hook
Open a map on your phone, and a blue dot appears. It looks simple. But that dot is the answer to a physics problem, and your phone solves it again about once a second.

It's listening to satellites twenty thousand kilometers away, and comparing clocks to within billionths of a second. And those clocks have a problem. In orbit, time runs at a slightly different speed than it does in your pocket.

Ignore that, and the distances your phone measures would slip by more than ten kilometers, every single day. Your dot could wander off the street, out of the neighborhood, and out of the city.

So how does a phone with a cheap clock know where it's standing? And why does it need Einstein to do it?

# ch1
Start with a thunderstorm. You see the flash, you count the seconds, and then you hear the bang. Sound covers about a kilometer every three seconds, so the delay tells you the distance.

GPS plays the same game, with radio instead of thunder.

Each satellite broadcasts a message that says two things: here's where I am, and here's the exact time I sent this. Your phone notes when the message arrives. Multiply the travel time by the speed of light, and you have a distance.

But light is fast. It covers nearly three hundred thousand kilometers in one second. From a GPS satellite, the signal reaches you in about seventy thousandths of a second. That's quicker than a blink.

So tiny timing errors become big distances. Get the time wrong by a thousandth of a second, and you're off by three hundred kilometers. A millionth of a second? Three hundred meters. And a billionth of a second, one nanosecond, is thirty centimeters. About the length of a ruler.

So to put you on the right side of the street, GPS has to measure time to around ten billionths of a second.

How does a phone do that? Every satellite repeats its own pattern of ones and zeros, like a fingerprint. Your phone knows every pattern. So it plays its own copy, and slides that copy along until the two line up. The amount it had to slide is the travel time.

And it does this with a signal that's incredibly faint. The satellite transmits with roughly the power of a light bulb, and by the time that reaches you, it's weaker than the background noise. The pattern is what lets your phone pick it out.

# ch2
So now you have one distance. What does that actually tell you?

Say the first satellite is twenty-one thousand kilometers away. You could be anywhere that's exactly that far from it. Put all of those places together, and they make a giant sphere, with the satellite at its center. You're somewhere on its surface.

Add a second satellite, twenty-three thousand kilometers away. That's a second sphere. You have to be on both at once, and where two spheres cross, they make a circle. That's better, but the circle is still thousands of kilometers around.

A third satellite gives you a third sphere, and it cuts through that circle at just two points. One of them is easy to throw away, because it's far out in space. The other one is on the ground, right where you're standing.

This is called trilateration. People often say triangulation, but that's a different trick. Triangulation measures angles. GPS never measures an angle. It works entirely from distances.

So three satellites should be enough. Three distances, for three unknowns: how far north you are, how far east, and how high up.

And if your phone had a perfect clock, three would be enough.

But it doesn't. So in practice, the spheres don't quite meet where they should. Every one of them is the wrong size, and instead of one clean point, you get a gap.

That gap isn't random, though. It's a clue. And a fourth satellite is what lets your phone read it. With four, you get your exact position, and you fix your clock at the same time.

# ch3
Every GPS satellite carries several atomic clocks. Most of them use rubidium. Inside, a vapor of rubidium atoms responds to one very precise microwave frequency: about six point eight billion cycles every second. Lock onto that, count the cycles, and you have a clock that drifts by only a few billionths of a second in a day.

Your phone has a sliver of quartz. It's cheap, it's tiny, and it's perfectly good for an alarm. But it can drift by around a millionth of a second, every second. And each time it does, your distances go wrong by another three hundred meters.

You could try putting an atomic clock in every phone. But they're expensive, they're power hungry, and the ones on GPS satellites are about the size of a shoebox.

So the engineers did something smarter. They noticed that your phone's clock is wrong by the same amount for every satellite. If it's running a little ahead, every distance comes out too long, by exactly the same length.

That turns a messy error into one unknown number. So now your phone has four unknowns: north, east, up, and time. Four unknowns need four measurements. And that's the fourth satellite.

Watch what happens. With the clock wrong, the four spheres miss each other. Now turn the clock back a little, and every sphere shrinks together. Keep going. At one setting, and only one, all four meet at a single point.

That point is where you are. And that setting is the correct time.

So your phone gets its position, and it gets the time as a bonus. A cheap piece of quartz borrows the accuracy of the atomic clocks overhead. Power grids, phone networks, and banks use GPS for exactly this. Not to find out where they are, but to find out what time it is.

But all of this rests on one assumption: that the clocks in orbit agree with the clocks on the ground. And left alone, they don't.

# ch4
Einstein showed that time doesn't run at the same speed for everyone. It depends on how fast you're moving, and on how strong gravity is where you are. GPS satellites are affected by both.

First, speed. This is special relativity, from nineteen oh five. A moving clock ticks more slowly. GPS satellites travel at about fourteen thousand kilometers an hour, and at that speed, their clocks lose about seven microseconds a day, compared with a clock on the ground.

Second, gravity. This is general relativity, from nineteen fifteen. Mass bends spacetime, and the deeper you sit in that bend, the slower your time runs. You're near the bottom, on the surface of the Earth. The satellites are twenty thousand kilometers up, where gravity is much weaker. So their clocks run faster, by about forty-five microseconds a day.

The two effects pull in opposite directions, and gravity wins. Forty-five, minus seven, leaves thirty-eight microseconds a day.

Thirty-eight millionths of a second sounds like nothing. But remember the exchange rate: one microsecond is three hundred meters. So thirty-eight of them is more than eleven kilometers, and it builds up every day.

To be fair, that's the error in each raw distance. The satellites all drift together, so your phone's clock trick would hide some of it. But their positions are predicted using that same time, so the whole system would slowly come apart.

When the first cesium clock was launched to test GPS, in nineteen seventy-seven, not everyone was convinced. So the engineers built in a correction, and left it switched off. For about twenty days, they just let the clock run. It gained roughly thirty-eight microseconds a day, within about one percent of Einstein's prediction. Then they switched the correction on.

Today, the fix is made before launch. The clocks are supposed to tick at ten point two three megahertz. So on the ground, they're set very slightly slow, by less than five parts in ten billion. Once they reach orbit, relativity speeds them up, and they tick exactly right.

# ch5
Even with perfect clocks, the real world gets in the way.

First, the signal has to cross the atmosphere. High up, charged particles in the ionosphere delay it, and that can add several meters, sometimes a lot more. Newer phones listen on two frequencies. Each one is delayed by a different amount, so comparing them reveals the error, and cancels most of it.

Then there are cities. Tall buildings block some satellites, and bounce the signals from others. A reflected signal takes a longer path, so your phone thinks the satellite is further away. That's why your dot sometimes jumps across the street.

And because the signals are so faint, they're easy to drown out. A small jammer can wipe out GPS for kilometers around. That's why planes, ships, and phones don't rely on GPS alone.

Even so, under an open sky, an ordinary phone usually lands within about five meters.

Think about what that takes. About thirty satellites, crossing the sky at fourteen thousand kilometers an hour. Atomic clocks, deliberately set wrong, so that they'll be right. Four spheres, meeting at a single point. And two theories, more than a century old, correcting for time itself.

All of that, just to draw one small blue dot.

You are here.
