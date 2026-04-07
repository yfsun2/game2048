import { _decorator, Component, Node, Label, Color, Sprite } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Tile')
export class Tile extends Component {
    @property(Label)
    numLabel: Label = null!;

    @property(Sprite)
    sprite: Sprite = null!; // 这里要关联 Sprite

    private _value = 0;

    public get value() { return this._value; }

    public setValue(v: number) {
        this._value = v;
        this.numLabel.string = v === 0 ? '' : v.toString();
        this.updateColor();
    }

    private updateColor() {
        let color = Color.WHITE.clone();
        switch (this._value) {
            case 0:    color.set(185,173,161); break;
            case 2:    color.set(238, 228, 218); break;
            case 4:    color.set(237, 224, 200); break;
            case 8:    color.set(242, 177, 121); break;
            case 16:   color.set(245, 149, 99);  break;
            case 32:   color.set(246, 124, 95);  break;
            case 64:   color.set(246, 94, 59);   break;
            case 128:  color.set(237, 207, 114); break;
            case 256:  color.set(237, 204, 98);  break;
            case 512:  color.set(237, 200, 80);  break;
            case 1024: color.set(237, 197, 63);  break;
            case 2048: color.set(237, 194, 46);  break;
            default:   color.set(204, 192, 178); break;
        }
        this.sprite.color = color;
    }
}