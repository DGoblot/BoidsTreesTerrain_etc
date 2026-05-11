const CANVAS_HEIGHT = 600;
const CANVAS_WIDTH = 600;
const POINT_NUMBER = 100;
const NOISE_SCALE = 0.015;
const TREE_NUMBER = 10;
const BOID_NUMBER = 50;
const RANGE = 50;
const SPEED = 0.2;
const ROTATION_SPEED = 0.001;
const SEPARATION_FACTOR = 1.0;
const ALIGNMENT_FACTOR = 1.0;
const COHESION_FACTOR = 0.7;

class Boid {
  constructor(x, y, dir) {
    this.x = x;
    this.y = y;
    this.dir = dir;
  }
  draw() {
    strokeWeight(1);
    stroke('#000000');
    fill('#FF0000')
   
    let front = p5.Vector.mult(p5.Vector.normalize(this.dir), 15);
    let side = p5.Vector.rotate(front, PI/2);
    side.div(3.5);
    
    triangle(this.x + front.x, this.y + front.y, this.x + side.x, this.y + side.y, this.x - side.x, this.y - side.y);
  }
  
  loop_canvas() {
    if (this.x > CANVAS_WIDTH) { this.x = 0; }
    if (this.x < 0) { this.x = CANVAS_WIDTH; }
    if (this.y > CANVAS_HEIGHT) { this.y = 0; }
    if (this.y < 0) { this.y = CANVAS_HEIGHT; }
  }
  
  move() {
    this.loop_canvas()
    let pos = createVector(this.x, this.y);
    let separation = createVector(0,0);
    let alignment = createVector(0,0);
    let cohesion = createVector(0,0);
    let boid_number = 0
    for (let boid of boid_list) { 
      if (boid == this) { continue; }
      
      let other_pos = createVector(boid.x, boid.y);
      if (pos.dist(other_pos) > RANGE || pos.dist(other_pos) == 0) { continue; }
      
      boid_number += 1;
      separation.add(p5.Vector.sub(pos,other_pos).div(pos.dist(other_pos)));
      alignment.add(boid.dir);
      cohesion.add(other_pos);
      
    }
    if (boid_number != 0) {
      separation.div(boid_number);
      
      alignment.div(boid_number);
      alignment.normalize();
      
      cohesion.div(boid_number);
      cohesion.sub(pos);
      cohesion.normalize();
    }
    else {
      let dir_normal = p5.Vector.normalize(this.dir);
      this.x += dir_normal.x * SPEED * deltaTime;
      this.y += dir_normal.y * SPEED * deltaTime;
      return;
    }
    
    let target_dir = separation.mult(SEPARATION_FACTOR);
    target_dir.add(alignment.mult(ALIGNMENT_FACTOR));
    target_dir.add(cohesion.mult(COHESION_FACTOR));
    
    this.dir.lerp(target_dir, deltaTime * ROTATION_SPEED);
    let dir_normal = p5.Vector.normalize(this.dir);
    this.x += dir_normal.x * SPEED * deltaTime;
    this.y += dir_normal.y * SPEED * deltaTime;
  }
  
  
}

class Cloud {
   constructor(x, y, h, w) {
    this.x = x;
    this.y = y;
    this.h = h;
    this.w = w;
    this.v = 0.05;
   }
  draw() {
    this.x += this.v * deltaTime;
    strokeWeight(0);
    stroke('rgb(0,0,0)');
    fill('rgb(255,255,255)');
    ellipse(this.x, this.y, this.h, this.w);
  }
}

class Tree {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.buffer = createGraphics(CANVAS_WIDTH, CANVAS_HEIGHT);
  }
  
  new_branch(x, y, angle, h, depth) {
    if (depth == 0) { return}
    let next_x = x + random(-3,3) + sin(angle) * h;
    let next_y = y + random(-3,3) - cos(angle) * h;
    
    this.buffer.strokeWeight(0);
    this.buffer.fill('green')
    this.buffer.circle(next_x, next_y, 1/h * 30);
                     
    this.buffer.strokeWeight(h * 0.1);
    this.buffer.stroke('rgb(187,93,39)');
    this.buffer.line(x, y, next_x, next_y);
    

    this.new_branch(next_x, next_y, angle + random(-0.5,-0.1), h*random(0.6, 0.8), depth-1);
    this.new_branch(next_x, next_y, angle + random(0.01,0.5), h*0.8, depth-1);
  }
    
  draw() {
    this.new_branch(this.x, this.y, 0, 20, 7);
  }
}

let time = 0;
let cloud_timer = 500;
let y_list = [];
let y_list2 = [];
let y_list3 = [];
let x_list = [];
let cloud_list = [];
let tree_list = [];
let boid_list = [];

function setup() {
  createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
  frameRate(60);
  smooth();
  
  noiseSeed(random() * 1000);
  for(let i = 0; i < POINT_NUMBER + 1; i++) {
      let x = i * CANVAS_WIDTH/POINT_NUMBER;
      let y = CANVAS_HEIGHT/2 * noise(i * NOISE_SCALE);
      x_list.push(x);
      y_list.push(y);
      y_list2.push(y + 100 + random(-3,3));
      y_list3.push(y + 200 + random(-3,3));
  }
  
  for(let i = 0; i < TREE_NUMBER; i++) {
    let index = floor(random(0, y_list.length));
    let tree = new Tree(x_list[index], y_list[index]);
    tree.draw();
    tree_list.push(tree);
  }
  for(let i = 0; i < BOID_NUMBER; i++) {
    let boid = new Boid(CANVAS_WIDTH/2, CANVAS_HEIGHT/2, createVector(random(-1,1),random(-1,1)));
    boid_list.push(boid);
    
  }
}

function draw() {
  time += deltaTime
  if (time > cloud_timer) {
    let cloud = new Cloud(-10, random(0, 200), random(20, 30), random(15, 20));
    cloud_list.push(cloud);
    time = 0;
    cloud_timer = random(500, 1000);
  }
  
  
  
  background('rgb(61,183,232)');
  for (let i = 0; i < cloud_list.length; i++) {
    if (this.x > CANVAS_WIDTH) { cloud_list.splice(i, 1); }
    else { cloud_list[i].draw(); }
  }
  
  
  
  montain(y_list);
  for (let tree of tree_list) { image(tree.buffer, 0, 0); }
  for (let boid of boid_list) { 
    boid.move();
    boid.draw();
    
  }
}

function montain() {
  beginShape();
  for(let i = 0; i < y_list.length + 1; i++) {
    vertex(x_list[i], y_list[i]);
  }
  vertex(CANVAS_WIDTH,CANVAS_HEIGHT);
  vertex(0,CANVAS_HEIGHT);
  strokeWeight(8);
  stroke('rgb(198,140,62)');
  fill('rgb(165,127,30)');
  endShape(CLOSE);
  
  beginShape();
  for(let i = 0; i < y_list2.length + 1; i++) {
    vertex(x_list[i], y_list2[i]);
  }
  vertex(CANVAS_WIDTH,CANVAS_HEIGHT);
  vertex(0,CANVAS_HEIGHT);
  strokeWeight(0);
  fill('rgb(125,96,70)');
  endShape(CLOSE);
  
  beginShape();
  for(let i = 0; i < y_list3.length + 1; i++) {
    vertex(x_list[i], y_list3[i]);
  }
  vertex(CANVAS_WIDTH,CANVAS_HEIGHT);
  vertex(0,CANVAS_HEIGHT);
  strokeWeight(0);
  fill('rgb(100,79,57)');
  endShape(CLOSE);
}