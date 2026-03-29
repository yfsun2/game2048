import { _decorator, Component, Node, instantiate, Prefab, input, Input, EventKeyboard, KeyCode, Label } from 'cc';
import { Tile } from './Tile';
const { ccclass, property } = _decorator;

@ccclass('Game2048')
export class Game2048 extends Component {
    @property(Node)
    board: Node = null!;

    @property(Prefab)
    tilePrefab: Prefab = null!;

    @property(Label)
    scoreLabel: Label = null!;

    @property(Label)
    tipLabel: Label = null!;

    private grid: number[][] = [];
    private size = 4;
    private tileSize = 80;
    private gap = 10;
    private score = 0;
    private canMove = true;

    onLoad() {
        this.initGrid();
        this.addRandom();
        this.addRandom();
        this.refreshTiles();

        input.on(Input.EventType.KEY_DOWN, this.onKey, this);
    }

    initGrid() {
        for (let y = 0; y < this.size; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.size; x++) {
                this.grid[y][x] = 0;
            }
        }
    }

    onKey(e: EventKeyboard) {
        if (!this.canMove) return;

        let moved = false;
        if (e.keyCode === KeyCode.ARROW_LEFT) moved = this.left();
        if (e.keyCode === KeyCode.ARROW_RIGHT) moved = this.right();
        if (e.keyCode === KeyCode.ARROW_UP) moved = this.up();
        if (e.keyCode === KeyCode.ARROW_DOWN) moved = this.down();

        if (moved) {
            this.addRandom();
            this.refreshTiles();
            this.checkWin();
            this.checkGameOver();
        }
    }

    // 左
    left() {
        let moved = false;
        for (let y = 0; y < 4; y++) {
            let row = this.grid[y].filter(v => v !== 0);
            let temp = [];
            for (let i = 0; i < row.length; i++) {
                if (i + 1 < row.length && row[i] === row[i + 1]) {
                    temp.push(row[i] * 2);
                    this.score += row[i] * 2;
                    i++;
                    moved = true;
                } else {
                    temp.push(row[i]);
                }
            }
            while (temp.length < 4) temp.push(0);
            if (temp.join() !== this.grid[y].join()) moved = true;
            this.grid[y] = temp;
        }
        return moved;
    }

    // 右
    right() {
        let moved = false;
        for (let y = 0; y < 4; y++) {
            let row = this.grid[y].filter(v => v !== 0).reverse();
            let temp = [];
            for (let i = 0; i < row.length; i++) {
                if (i + 1 < row.length && row[i] === row[i + 1]) {
                    temp.push(row[i] * 2);
                    this.score += row[i] * 2;
                    i++;
                    moved = true;
                } else {
                    temp.push(row[i]);
                }
            }
            while (temp.length < 4) temp.push(0);
            temp = temp.reverse();
            if (temp.join() !== this.grid[y].join()) moved = true;
            this.grid[y] = temp;
        }
        return moved;
    }

    // 上
    up() {
        let moved = false;
        for (let x = 0; x < 4; x++) {
            let col = [];
            for (let y = 0; y < 4; y++) col.push(this.grid[y][x]);
            col = col.filter(v => v !== 0);

            let temp = [];
            for (let i = 0; i < col.length; i++) {
                if (i + 1 < col.length && col[i] === col[i + 1]) {
                    temp.push(col[i] * 2);
                    this.score += col[i] * 2;
                    i++;
                    moved = true;
                } else {
                    temp.push(col[i]);
                }
            }
            while (temp.length < 4) temp.push(0);

            for (let y = 0; y < 4; y++) {
                if (this.grid[y][x] !== temp[y]) moved = true;
                this.grid[y][x] = temp[y];
            }
        }
        return moved;
    }

    // 下
    down() {
        let moved = false;
        for (let x = 0; x < 4; x++) {
            let col = [];
            for (let y = 0; y < 4; y++) col.push(this.grid[y][x]);
            col = col.filter(v => v !== 0).reverse();

            let temp = [];
            for (let i = 0; i < col.length; i++) {
                if (i + 1 < col.length && col[i] === col[i + 1]) {
                    temp.push(col[i] * 2);
                    this.score += col[i] * 2;
                    i++;
                    moved = true;
                } else {
                    temp.push(col[i]);
                }
            }
            while (temp.length < 4) temp.push(0);
            temp = temp.reverse();

            for (let y = 0; y < 4; y++) {
                if (this.grid[y][x] !== temp[y]) moved = true;
                this.grid[y][x] = temp[y];
            }
        }
        return moved;
    }

    addRandom() {
        let list = [];
        for (let y = 0; y < 4; y++) {
            for (let x = 0; x < 4; x++) {
                if (this.grid[y][x] === 0) list.push({ x, y });
            }
        }
        if (list.length === 0) return;
        let p = list[Math.floor(Math.random() * list.length)];
        this.grid[p.y][p.x] = Math.random() < 0.9 ? 2 : 4;
    }

    // 关键修复：方块排列正确
    refreshTiles() {
        this.board.destroyAllChildren();
        this.scoreLabel.string = 'score: ' + this.score;

        let startX = -150;
        let startY = 150;

        for (let y = 0; y < 4; y++) {
            for (let x = 0; x < 4; x++) {
                let v = this.grid[y][x];
                if (v === 0) continue;

                let node = instantiate(this.tilePrefab);
                node.parent = this.board;
                node.setPosition(
                    startX + x * (this.tileSize + this.gap),
                    startY - y * (this.tileSize + this.gap),
                    0
                );
                node.getComponent(Tile)!.setValue(v);
            }
        }
    }

    checkWin() {
        for (let y = 0; y < 4; y++)
            for (let x = 0; x < 4; x++)
                if (this.grid[y][x] === 2048) {
                    this.tipLabel.string = "YOU WIN";
                    this.canMove = false;
                    return true;
                }
        return false;
    }

    checkGameOver() {
        for (let y = 0; y < 4; y++)
            for (let x = 0; x < 4; x++)
                if (this.grid[y][x] === 0) return false;

        for (let y = 0; y < 4; y++) {
            for (let x = 0; x < 4; x++) {
                let v = this.grid[y][x];
                if (x < 3 && this.grid[y][x + 1] === v) return false;
                if (y < 3 && this.grid[y + 1][x] === v) return false;
            }
        }

        this.tipLabel.string = "GAME OVER";
        this.canMove = false;
        return true;
    }
}