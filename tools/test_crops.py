"""crops.py: one name per crop, and the greens that mandis file under an oilseed."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import crops  # noqa: E402


def main():
    c = crops.canon
    # The older pairs still hold.
    assert c("Lentil(Masur)(Whole)") == "Lentil (Masur)(Whole)"
    assert c("Red gram/Arhar/Tur(whole)") == "Arhar (Tur/Red Gram)(Whole)"
    assert c(" Sweet  Corn ") == "Sweet Corn" and c("Wheat") == "Wheat" and c("Cow") is None
    # Pairs the phone joins first (crop_canon.dart, after 1.0.13) are NOT joined
    # here yet: an older app's starred crop must keep getting its price.
    for name in ("Ladies Finger", "Chilly Capsicum", "Sajje", "Cardamom", "Sunflower", "Heena"):
        assert c(name) == name, (name, c(name))
    assert c("Indian Beans (Seam)") == "Indian Beans (Seam)"
    # Names that only look alike stay apart.
    for own in ("Paddy(Basmati)", "Paddy(Fine/Superfine/Grade A)", "Rice(Fine/Superfine/Grade A)", "Ginger(Dry)", "Ginger(Green)",
                "Sunflower Seed", "Capsicum", "Mustard", "Rayee", "Jasmine", "Kakada", "Green Avare(W)", "Tube Flower", "Same/Savi",
                "Semal", "Seam"):
        assert c(own) == own, (own, c(own))
    assert c("Ram") is None and c("Rambans(Agave /Century plant)") == "Rambans(Agave /Century plant)"
    # The greens filed under the oilseed: by price, row by row.
    rows = crops.canon_rows([
        {"commodity": "Indian Colza(Sarson)", "modal_price": "800", "market": "A"},
        {"commodity": "Indian Colza(Sarson)", "modal_price": 2900, "market": "B"},
        {"commodity": "Indian Colza(Sarson)", "modal_price": 6200, "market": "C"},
        {"commodity": "Indian Colza(Sarson)", "modal_price": None, "market": "D"},
        {"commodity": "Indian Colza(Sarson)", "modal_price": "x", "market": "E"},
        {"commodity": "Mustard", "modal_price": 900, "market": "F"},
        {"commodity": "Ladies Finger", "modal_price": 2500, "market": "G"},
        {"commodity": "Ram", "modal_price": 9000, "market": "H"},
    ])
    assert [(r["market"], r["commodity"]) for r in rows] == [
        ("A", "Leafy Vegetable(Sarson Saag)"), ("B", "Leafy Vegetable(Sarson Saag)"), ("C", "Indian Colza(Sarson)"), ("D", "Indian Colza(Sarson)"),
        ("E", "Indian Colza(Sarson)"), ("F", "Mustard"), ("G", "Ladies Finger")], rows
    assert rows[0]["modal_price"] == "800"       # only the name changes
    assert crops.canon("Leafy Vegetable(Sarson Saag)") == "Leafy Vegetable(Sarson Saag)"
    print("crops ok")


if __name__ == "__main__":
    main()
