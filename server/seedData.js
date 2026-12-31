export const INITIAL_CAFES = {
  "brew-bite": {
    "id": "brew-bite",
    "name": "BREW & BITE",
    "tagline": "Freshly Made. Happily Served."
  }
};

export const INITIAL_CATEGORIES = [
  {
    "id": "drinks",
    "name": "Drinks",
    "desc": "All refreshing sips & brews",
    "img": "/images/cat_fresh_juice.jpg",
    "sectionIds": [
      "fresh-juices",
      "milkshakes",
      "cold-beverages",
      "hot-beverages"
    ]
  },
  {
    "id": "fresh-juices",
    "name": "Fresh Juices",
    "desc": "Cold-pressed seasonal fruits",
    "img": "/images/cat_fresh_juice.jpg",
    "sectionIds": [
      "fresh-juices"
    ]
  },
  {
    "id": "milkshakes",
    "name": "Milkshakes",
    "desc": "Thick, creamy & indulgent",
    "img": "/images/cat_milkshake.jpg",
    "sectionIds": [
      "milkshakes"
    ]
  },
  {
    "id": "hot-beverages",
    "name": "Hot Beverages",
    "desc": "Artisan coffee & masala chai",
    "img": "/images/cat_hot_coffee.jpg",
    "sectionIds": [
      "hot-beverages"
    ]
  },
  {
    "id": "cold-beverages",
    "name": "Cold Beverages",
    "desc": "Iced lattes & mojitos",
    "img": "/images/cat_cold_brew.jpg",
    "sectionIds": [
      "cold-beverages"
    ]
  },
  {
    "id": "snacks",
    "name": "Snacks",
    "desc": "Crispy fries & garlic bread",
    "img": "/images/cat_snacks.jpg",
    "sectionIds": [
      "snacks"
    ]
  },
  {
    "id": "sandwiches",
    "name": "Sandwiches",
    "desc": "Toasted & club classics",
    "img": "/images/cat_sandwich.jpg",
    "sectionIds": [
      "sandwiches"
    ]
  },
  {
    "id": "burgers",
    "name": "Burgers",
    "desc": "Juicy patties & melted cheese",
    "img": "/images/cat_burger.jpg",
    "sectionIds": [
      "burgers"
    ]
  },
  {
    "id": "pizza",
    "name": "Pizza",
    "desc": "Hand-tossed wood-fired pies",
    "img": "/images/cat_pizza.jpg",
    "sectionIds": [
      "pizza"
    ]
  },
  {
    "id": "desserts",
    "name": "Desserts",
    "desc": "Warm brownies & pastries",
    "img": "/images/cat_dessert.jpg",
    "sectionIds": [
      "desserts"
    ]
  },
  {
    "id": "ice-cream",
    "name": "Ice Cream",
    "desc": "Scoops & sundae bowls",
    "img": "/images/cat_dessert.jpg",
    "sectionIds": [
      "ice-cream"
    ]
  },
  {
    "id": "special-items",
    "name": "Special Items",
    "desc": "Chef combos & cafe specials",
    "img": "/images/hero_cafe_spread.jpg",
    "sectionIds": [
      "special-items"
    ]
  }
];

export const INITIAL_SECTIONS = [
  {
    "id": "fresh-juices",
    "title": "Fresh Juice",
    "items": [
      {
        "id": "lemon-juice",
        "name": "Lemon Juice",
        "price": 40,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Freshly squeezed citrus cooler with your choice of sweet or salt.",
        "img": "/images/cat_fresh_juice.jpg",
        "question": "How would you like your lemon juice?",
        "groups": [
          {
            "id": "sweetness",
            "label": "Sweetness",
            "type": "single",
            "required": true,
            "options": [
              {
                "label": "Sweet",
                "price": 0
              },
              {
                "label": "Salt",
                "price": 0
              },
              {
                "label": "Normal",
                "price": 0
              },
              {
                "label": "No sugar",
                "price": 0
              }
            ]
          },
          {
            "id": "ice",
            "label": "Ice Preference",
            "type": "single",
            "required": false,
            "options": [
              {
                "label": "With Ice",
                "price": 0
              },
              {
                "label": "Without Ice",
                "price": 0
              }
            ]
          },
          {
            "id": "intensity",
            "label": "Sweetness Intensity",
            "type": "single",
            "required": false,
            "options": [
              {
                "label": "Mild",
                "price": 0
              },
              {
                "label": "Medium",
                "price": 0
              },
              {
                "label": "Extra",
                "price": 0
              }
            ]
          },
          {
            "id": "addons",
            "label": "Additional Ingredients",
            "type": "multi",
            "required": false,
            "options": [
              {
                "label": "Extra Lemon",
                "price": 10
              },
              {
                "label": "Mint",
                "price": 10
              },
              {
                "label": "Ginger",
                "price": 10
              }
            ]
          }
        ],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "watermelon-juice",
        "name": "Watermelon Juice",
        "price": 60,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Chilled, hydrating watermelon pressed fresh to order.",
        "img": "/images/cat_fresh_juice.jpg",
        "question": "Customize your Watermelon Juice",
        "groups": [
          {
            "id": "sugar",
            "label": "Sugar Level",
            "type": "single",
            "required": true,
            "options": [
              {
                "label": "Normal",
                "price": 0
              },
              {
                "label": "No Sugar",
                "price": 0
              },
              {
                "label": "Less Sugar",
                "price": 0
              },
              {
                "label": "Extra Sweet",
                "price": 0
              }
            ]
          },
          {
            "id": "ice",
            "label": "Ice Preference",
            "type": "single",
            "required": false,
            "options": [
              {
                "label": "With Ice",
                "price": 0
              },
              {
                "label": "Without Ice",
                "price": 0
              }
            ]
          }
        ],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "muskmelon-juice",
        "name": "Muskmelon Juice",
        "price": 60,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Velvety, naturally sweet muskmelon blend.",
        "img": "/images/cat_fresh_juice.jpg",
        "groups": [
          {
            "id": "sugar",
            "label": "Sugar Level",
            "type": "single",
            "required": true,
            "options": [
              {
                "label": "Normal",
                "price": 0
              },
              {
                "label": "No Sugar",
                "price": 0
              },
              {
                "label": "Less Sugar",
                "price": 0
              }
            ]
          },
          {
            "id": "ice",
            "label": "Ice Preference",
            "type": "single",
            "required": false,
            "options": [
              {
                "label": "With Ice",
                "price": 0
              },
              {
                "label": "Without Ice",
                "price": 0
              }
            ]
          }
        ],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "papaya-juice",
        "name": "Papaya Juice",
        "price": 60,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Smooth ripe papaya juice with a hint of lime.",
        "img": "/images/cat_fresh_juice.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "orange-juice",
        "name": "Orange Juice",
        "price": 70,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "100% cold-pressed Nagpur oranges.",
        "img": "/images/cat_fresh_juice.jpg",
        "groups": [
          {
            "id": "ice",
            "label": "Ice Preference",
            "type": "single",
            "required": true,
            "options": [
              {
                "label": "With Ice",
                "price": 0
              },
              {
                "label": "Without Ice",
                "price": 0
              }
            ]
          }
        ],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "pineapple-juice",
        "name": "Pineapple Juice",
        "price": 70,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Tangy golden pineapple pressed fresh.",
        "img": "/images/items/pineapple-juice.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "pomegranate-juice",
        "name": "Pomegranate Juice",
        "price": 90,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Rich ruby anar juice, no added water.",
        "img": "/images/cat_fresh_juice.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "grape-juice",
        "name": "Grape Juice",
        "price": 70,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Sweet black grape cooler.",
        "img": "/images/cat_fresh_juice.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "apple-juice",
        "name": "Apple Juice",
        "price": 80,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Crisp orchard apples pressed fresh.",
        "img": "/images/cat_fresh_juice.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "mixed-fruit-juice",
        "name": "Mixed Fruit Juice",
        "price": 90,
        "veg": true,
        "bestseller": false,
        "available": false,
        "desc": "Seasonal fruit medley. (Currently sold out)",
        "img": "/images/cat_fresh_juice.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      }
    ]
  },
  {
    "id": "milkshakes",
    "title": "Milkshakes",
    "items": [
      {
        "id": "vanilla-shake",
        "name": "Vanilla Milkshake",
        "price": 90,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Classic Madagascar vanilla bean shake.",
        "img": "/images/cat_milkshake.jpg",
        "groups": [
          {
            "id": "style",
            "label": "Consistency",
            "type": "single",
            "required": true,
            "options": [
              {
                "label": "Regular",
                "price": 0
              },
              {
                "label": "Thick",
                "price": 15
              }
            ]
          }
        ],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "chocolate-shake",
        "name": "Chocolate Milkshake",
        "price": 100,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Rich Belgian cocoa blended with chilled milk & cream.",
        "img": "/images/cat_milkshake.jpg",
        "question": "Customize your Chocolate Milkshake",
        "groups": [
          {
            "id": "texture",
            "label": "Style",
            "type": "single",
            "required": true,
            "options": [
              {
                "label": "Regular",
                "price": 0
              },
              {
                "label": "Thick",
                "price": 20
              }
            ]
          },
          {
            "id": "extras",
            "label": "Add-ons",
            "type": "multi",
            "required": false,
            "options": [
              {
                "label": "Extra Chocolate",
                "price": 20
              },
              {
                "label": "Extra Ice Cream",
                "price": 30
              },
              {
                "label": "No Ice",
                "price": 0
              }
            ]
          }
        ],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "strawberry-shake",
        "name": "Strawberry Milkshake",
        "price": 100,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Real strawberry compote & cream.",
        "img": "/images/cat_milkshake.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "oreo-shake",
        "name": "Oreo Milkshake",
        "price": 120,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Crushed Oreo cookies & vanilla cream.",
        "img": "/images/cat_milkshake.jpg",
        "groups": [
          {
            "id": "extras",
            "label": "Add-ons",
            "type": "multi",
            "required": false,
            "options": [
              {
                "label": "Extra Ice Cream",
                "price": 30
              },
              {
                "label": "Extra Oreo Crumble",
                "price": 20
              }
            ]
          }
        ],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "banana-shake",
        "name": "Banana Milkshake",
        "price": 90,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Creamy ripe banana with honey.",
        "img": "/images/cat_milkshake.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "butterscotch-shake",
        "name": "Butterscotch Milkshake",
        "price": 110,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Caramelized praline crunch & cream.",
        "img": "/images/cat_milkshake.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      }
    ]
  },
  {
    "id": "cold-beverages",
    "title": "Mojitos & Cold Drinks",
    "items": [
      {
        "id": "virgin-mojito",
        "name": "Classic Mint Mojito",
        "price": 90,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Crushed mint, lime, and sparkling soda.",
        "img": "/images/cat_cold_brew.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "iced-latte",
        "name": "Iced Caramel Latte",
        "price": 130,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Double espresso over ice with oat or dairy milk.",
        "img": "/images/cat_cold_brew.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "cold-brew-tonic",
        "name": "Cold Brew Citrus Tonic",
        "price": 140,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "18-hour steeped cold brew over sparkling tonic.",
        "img": "/images/cat_cold_brew.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "blue-lagoon",
        "name": "Blue Curacao Cooler",
        "price": 100,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Zesty citrus fizz with crushed ice.",
        "img": "/images/items/blue-lagoon.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      }
    ]
  },
  {
    "id": "hot-beverages",
    "title": "Hot Drinks",
    "items": [
      {
        "id": "cappuccino",
        "name": "Artisan Cappuccino",
        "price": 110,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Velvety microfoam over freshly pulled espresso.",
        "img": "/images/items/cappuccino.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "masala-chai",
        "name": "Spiced Masala Chai",
        "price": 50,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Brewed with crushed cardamom and ginger.",
        "img": "/images/cat_hot_coffee.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "cafe-mocha",
        "name": "Belgian Cafe Mocha",
        "price": 130,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Espresso, dark chocolate ganache & steamed milk.",
        "img": "/images/cat_hot_coffee.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      },
      {
        "id": "filter-coffee",
        "name": "South Indian Filter Coffee",
        "price": 60,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Traditional brass-tumbler decoction coffee.",
        "img": "/images/cat_hot_coffee.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 10
      }
    ]
  },
  {
    "id": "snacks",
    "title": "Snacks",
    "items": [
      {
        "id": "french-fries",
        "name": "French Fries",
        "price": 80,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Crispy golden salted fries with tomato dip.",
        "img": "/images/cat_snacks.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "masala-fries",
        "name": "Masala Fries",
        "price": 100,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Tossed in house peri-peri & chaat spice.",
        "img": "/images/cat_snacks.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "veg-nuggets",
        "name": "Veg Nuggets",
        "price": 100,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "6 pcs crunchy vegetable nuggets.",
        "img": "/images/cat_snacks.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "garlic-bread",
        "name": "Garlic Bread",
        "price": 110,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Toasted herb-garlic baguette slices.",
        "img": "/images/cat_snacks.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "cheese-balls",
        "name": "Cheese Balls",
        "price": 120,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Molten cheddar & mozzarella bites.",
        "img": "/images/cat_snacks.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      }
    ]
  },
  {
    "id": "sandwiches",
    "title": "Sandwiches",
    "items": [
      {
        "id": "veg-sandwich",
        "name": "Veg Sandwich",
        "price": 90,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Crisp cucumber, tomato, onion & green chutney.",
        "img": "/images/cat_sandwich.jpg",
        "question": "Customize your Sandwich",
        "groups": [
          {
            "id": "toast",
            "label": "Preparation",
            "type": "single",
            "required": true,
            "options": [
              {
                "label": "Toasted",
                "price": 0
              },
              {
                "label": "Not Toasted",
                "price": 0
              }
            ]
          },
          {
            "id": "addons",
            "label": "Add-ons & Removals",
            "type": "multi",
            "required": false,
            "options": [
              {
                "label": "Extra Cheese",
                "price": 30
              },
              {
                "label": "Extra Vegetables",
                "price": 20
              },
              {
                "label": "No Onion",
                "price": 0
              },
              {
                "label": "No Tomato",
                "price": 0
              }
            ]
          }
        ],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "grilled-cheese-sandwich",
        "name": "Grilled Cheese Sandwich",
        "price": 120,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Golden grilled bread with melted cheddar.",
        "img": "/images/cat_sandwich.jpg",
        "groups": [
          {
            "id": "addons",
            "label": "Add-ons",
            "type": "multi",
            "required": false,
            "options": [
              {
                "label": "Extra Cheese",
                "price": 30
              },
              {
                "label": "No Onion",
                "price": 0
              }
            ]
          }
        ],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "paneer-sandwich",
        "name": "Paneer Sandwich",
        "price": 130,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Spiced tandoori paneer & bell peppers.",
        "img": "/images/cat_sandwich.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "club-sandwich",
        "name": "Club Sandwich",
        "price": 150,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Triple-decker cafe classic with fries.",
        "img": "/images/cat_sandwich.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      }
    ]
  },
  {
    "id": "burgers",
    "title": "Burgers",
    "items": [
      {
        "id": "veg-burger",
        "name": "Veg Burger",
        "price": 100,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Crispy herb-potato patty, lettuce & house mayo.",
        "img": "/images/cat_burger.jpg",
        "question": "Customize your Burger",
        "groups": [
          {
            "id": "spice",
            "label": "Spice Level",
            "type": "single",
            "required": true,
            "options": [
              {
                "label": "Mild",
                "price": 0
              },
              {
                "label": "Medium",
                "price": 0
              },
              {
                "label": "Hot",
                "price": 0
              }
            ]
          },
          {
            "id": "extras",
            "label": "Add-ons & Removals",
            "type": "multi",
            "required": false,
            "options": [
              {
                "label": "Extra Cheese",
                "price": 30
              },
              {
                "label": "Extra Patty",
                "price": 50
              },
              {
                "label": "Extra Sauce",
                "price": 15
              },
              {
                "label": "No Onion",
                "price": 0
              },
              {
                "label": "No Tomato",
                "price": 0
              }
            ]
          }
        ],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "cheese-burger",
        "name": "Cheese Burger",
        "price": 130,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Melted cheddar slice over crispy patty.",
        "img": "/images/cat_burger.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "paneer-burger",
        "name": "Paneer Burger",
        "price": 140,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Crispy spiced paneer fillet & slaw.",
        "img": "/images/cat_burger.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "double-cheese-burger",
        "name": "Double Cheese Burger",
        "price": 160,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Double patty & double melted cheese.",
        "img": "/images/cat_burger.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      }
    ]
  },
  {
    "id": "pizza",
    "title": "Pizza",
    "items": [
      {
        "id": "margherita-pizza",
        "name": "Margherita Pizza",
        "price": 150,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "San Marzano tomato, fresh mozzarella & basil.",
        "img": "/images/cat_pizza.jpg",
        "question": "Choose size & crust",
        "groups": [
          {
            "id": "size",
            "label": "Size",
            "type": "single",
            "required": true,
            "options": [
              {
                "label": "Small (7\")",
                "price": 0
              },
              {
                "label": "Medium (10\")",
                "price": 70
              },
              {
                "label": "Large (12\")",
                "price": 130
              }
            ]
          },
          {
            "id": "crust",
            "label": "Crust",
            "type": "single",
            "required": true,
            "options": [
              {
                "label": "Regular Crust",
                "price": 0
              },
              {
                "label": "Thin Crust",
                "price": 0
              }
            ]
          },
          {
            "id": "toppings",
            "label": "Extra Toppings",
            "type": "multi",
            "required": false,
            "options": [
              {
                "label": "Extra Cheese",
                "price": 40
              },
              {
                "label": "Extra Olives & Jalapenos",
                "price": 30
              }
            ]
          }
        ],
        "parcelEligible": true,
        "parcelCharge": 25
      },
      {
        "id": "farmhouse-pizza",
        "name": "Farmhouse Pizza",
        "price": 200,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Bell peppers, mushrooms, sweet corn & olives.",
        "img": "/images/cat_pizza.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 25
      },
      {
        "id": "paneer-pizza",
        "name": "Paneer Pizza",
        "price": 190,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Smoky tikka paneer, red onion & mozzarella.",
        "img": "/images/cat_pizza.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 25
      },
      {
        "id": "cheese-burst-pizza",
        "name": "Cheese Burst Pizza",
        "price": 220,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Liquid cheddar-stuffed crust & extra mozzarella.",
        "img": "/images/cat_pizza.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 25
      }
    ]
  },
  {
    "id": "desserts",
    "title": "Desserts",
    "items": [
      {
        "id": "brownie-sundae",
        "name": "Warm Brownie & Ice Cream",
        "price": 140,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Fudge brownie with vanilla scoop & hot chocolate.",
        "img": "/images/cat_dessert.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "choco-lava",
        "name": "Choco Lava Cake",
        "price": 110,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Warm molten chocolate center.",
        "img": "/images/cat_dessert.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      },
      {
        "id": "tiramisu-cup",
        "name": "Espresso Tiramisu Cup",
        "price": 150,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Mascarpone cream layered with espresso-soaked sponge.",
        "img": "/images/cat_dessert.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 15
      }
    ]
  },
  {
    "id": "ice-cream",
    "title": "Ice Cream",
    "items": [
      {
        "id": "belgian-choco-scoop",
        "name": "Belgian Chocolate Scoop",
        "price": 80,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Velvety dark chocolate artisan gelato.",
        "img": "/images/cat_dessert.jpg",
        "groups": [
          {
            "id": "serve",
            "label": "Serving Style",
            "type": "single",
            "required": true,
            "options": [
              {
                "label": "Cup",
                "price": 0
              },
              {
                "label": "Waffle Cone",
                "price": 20
              }
            ]
          },
          {
            "id": "toppings",
            "label": "Toppings",
            "type": "multi",
            "required": false,
            "options": [
              {
                "label": "Hot Fudge",
                "price": 20
              },
              {
                "label": "Roasted Almonds",
                "price": 25
              }
            ]
          }
        ],
        "parcelEligible": false,
        "parcelCharge": 0
      },
      {
        "id": "vanilla-bean-scoop",
        "name": "Madagascar Vanilla Scoop",
        "price": 70,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Pure vanilla bean ice cream.",
        "img": "/images/cat_dessert.jpg",
        "groups": [],
        "parcelEligible": false,
        "parcelCharge": 0
      },
      {
        "id": "hot-fudge-sundae",
        "name": "Classic Hot Fudge Sundae",
        "price": 140,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Double scoop with warm fudge, nuts & cherry.",
        "img": "/images/cat_dessert.jpg",
        "groups": [],
        "parcelEligible": false,
        "parcelCharge": 0
      }
    ]
  },
  {
    "id": "special-items",
    "title": "Special Items",
    "items": [
      {
        "id": "cafe-breakfast-combo",
        "name": "Brew & Bite Morning Combo",
        "price": 199,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Artisan Cappuccino + Grilled Cheese Sandwich + Fries.",
        "img": "/images/hero_cafe_spread.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 25
      },
      {
        "id": "burger-shake-combo",
        "name": "Burger & Shake Duo",
        "price": 210,
        "veg": true,
        "bestseller": true,
        "available": true,
        "desc": "Cheese Burger paired with Chocolate Milkshake.",
        "img": "/images/hero_cafe_spread.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 25
      },
      {
        "id": "pizza-mojito-combo",
        "name": "Pizza & Mojito Meal",
        "price": 230,
        "veg": true,
        "bestseller": false,
        "available": true,
        "desc": "Margherita Pizza (7\") + Classic Mint Mojito.",
        "img": "/images/hero_cafe_spread.jpg",
        "groups": [],
        "parcelEligible": true,
        "parcelCharge": 25
      }
    ]
  }
];
