let circles = [];
let lastSec, lastMin, lastHr;
let printed = false;

// setup() is called once at page-load
function setup() {
  createCanvas(800, 600); // make an HTML canvas element width x height pixels
  
  let hr = hour() % 12; 
  if (hr === 0) hr = 12; 
  let min = minute();
  let sec = second();

  lastSec = sec;
  lastMin = min;
  lastHr = hr;

  // Pre-populate existing circles
  for (let i = 0; i < hr; i++) {
    circles.push(new FallingCircle('hr', i, true));
  }
  for (let i = 0; i < min; i++) {
    circles.push(new FallingCircle('min', i, true));
  }
  for (let i = 0; i < sec; i++) {
    circles.push(new FallingCircle('sec', i, true));
  }
}

// draw() is called 60 times per second
function draw() {
  background(240);
  
  let hr = hour() % 12;
  if (hr === 0) hr = 12;
  let min = minute();
  let sec = second();

  // Logic to add/remove circles based on time change.
  if (sec !== lastSec) {
    let count = circles.filter(c => c.type === 'sec').length;
    circles.push(new FallingCircle('sec', count, false));
    lastSec = sec;
  }

  if (min !== lastMin) {
    circles = circles.filter(c => c.type !== 'sec'); // Remove seconds
    let count = circles.filter(c => c.type === 'min').length;
    circles.push(new FallingCircle('min', count, false));
    lastMin = min;
  }

  if (hr !== lastHr) {
    circles = circles.filter(c => c.type !== 'min'); // Remove minutes.
    let count = circles.filter(c => c.type === 'hr').length;
    circles.push(new FallingCircle('hr', count, false));
    lastHr = hr;
  }

  for (let c of circles) {
    c.update();
    c.display();
  }

  // Print only on the first frame.
  if (sec === 0 && !printed) {
    console.log(min);
    printed = true;
  }

  // Reset so that we print the next minute.
  if (sec === 1) {
    printed = false;
  }
}

class FallingCircle {
  constructor(type, index, existsAlready) {
    this.type = type;
    this.spacing = 10; // Padding between circles.
    
    if (this.type === 'sec') {
      this.r = 20;
      this.x = random(this.r, width - this.r);
      this.floor = height - random(10, 30);
    } 
    else if (this.type === 'min') {
      this.r = 45;
      let cols = 12; // Twelve circles per row.
      let xIdx = index % cols;
      let yIdx = floor(index / cols);

      // Center the grid horizontally.
      let startX = ((width - (cols * (this.r + this.spacing))) / 2) + (this.r / 2);
      this.x = startX + (xIdx * (this.r + this.spacing));

      // Stack rows upwards from above the hour row.
      this.floor = height - 120 - (yIdx * (this.r + this.spacing));
    } 
    else if (this.type === 'hr') {
      this.r = 80;
      let cols = 6; // Six circles per row (max 2 rows for 12 hours).
      let xIdx = index % cols;
      let yIdx = floor(index / cols);
      let startX = ((width - (cols * (this.r + this.spacing))) / 2) + (this.r / 2);
      this.x = startX + (xIdx * (this.r + this.spacing));
      this.floor = height - 50 - (yIdx * (this.r + this.spacing));
    }

    if (existsAlready) {
      this.y = this.floor;
      this.vel = 0;
    } else {
      this.y = -this.r;
      this.vel = 0;
    }
    
    this.gravity = 0.4;
    this.bounce = 0.2;
  }

  update() {
    if (this.y < this.floor) {
      this.vel += this.gravity;
      this.y += this.vel;
    } else {
      this.y = this.floor;
      this.vel *= -this.bounce;
      if (abs(this.vel) < 0.1) {
        this.vel = 0;
      }
    }
  }

  display() {
    push();
    translate(this.x, this.y);
    stroke(0, 50, 200);
    strokeWeight(2);
    fill(100, 150, 255);

    if (this.type === 'sec') {
      ellipse(0, 0, this.r);
      fill(255);
      noStroke();
      for (let i = 0; i < 4; i++) {
        ellipse(cos(i * (PI / 2)) * 5, sin(i * (PI / 2)) * 5, 4);
      }
    } 
    else if (this.type === 'min') {
      ellipse(0, 0, this.r);
      for (let i = -(this.r / 2) + 5; i < this.r / 2; i += 8) {
        let h = sqrt(sq(this.r/2) - sq(i));
        line(i, -h, i, h);
      }
    } 
    else {
      fill(0, 80, 200);
      ellipse(0, 0, this.r);
    }
    pop();
  }
}