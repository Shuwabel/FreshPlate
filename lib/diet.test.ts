import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { generatePlan } from './planner'
import type { Recipe, RecipeSummary } from './types'

const dir = path.resolve(__dirname, '../data/recipes')
const recipes: Recipe[] = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))

// Words that contain a flagged word but name a plant.
const PLANTS = /coconut (milk|cream)|peanut butter|butter beans?|garden eggs?|vegetable (stock|bouillon|seasoning)( cubes?)?|cream of tartar|plant milk/gi
const MEAT_OR_FISH = /\b(meat|beef|goat|lamb|mutton|chicken|turkey|pork|gizzards?|liver|shaki|ponmo|cow (skin|foot)|fish|stockfish|catfish|tilapia|mackerel|prawns?|shrimps?|crayfish|periwinkles?|shito|yeet|stock|bouillon|seasoning cubes?)\b/i
const DAIRY_EGG_HONEY = /\b(eggs?|egg yolk|milk|butter|ghee|smen|cream|cheese|yoghurt|yogurt|honey|niter kibbeh)\b/i
// Stock, seasoning and bouillon cubes usually contain wheat.
const CUBES = /\b((stock|seasoning|bouillon|maggi|knorr)[\s-]*cubes?|bouillon|maggi)\b/i

const ingredientTexts = (r: Recipe) => r.ingredients.flatMap((g) => g.items).map((i) => `${i.name}; ${i.amount}; ${i.note ?? ''}`)
const offending = (r: Recipe, pattern: RegExp) => ingredientTexts(r).filter((t) => pattern.test(t.replace(PLANTS, '')))

describe('diet labels', () => {
  const vegetarian = recipes.filter((r) => r.diet.vegetarian || r.diet.vegan || r.tags.includes('vegetarian') || r.tags.includes('vegan'))
  const vegan = recipes.filter((r) => r.diet.vegan || r.tags.includes('vegan'))

  it.each(vegetarian.map((r) => [r.slug, r] as const))('%s has no meat or fish', (_, r) => {
    expect(offending(r, MEAT_OR_FISH)).toEqual([])
  })
  it.each(vegan.map((r) => [r.slug, r] as const))('%s has no dairy, egg or honey', (_, r) => {
    expect(offending(r, DAIRY_EGG_HONEY)).toEqual([])
  })
  const glutenFree = recipes.filter((r) => r.diet.glutenFree || r.tags.includes('gluten-free'))
  it.each(glutenFree.map((r) => [r.slug, r] as const))('%s has no stock cube unless it is a gluten-free one', (_, r) => {
    expect(ingredientTexts(r).filter((t) => CUBES.test(t) && !/gluten[- ]free/i.test(t))).toEqual([])
  })
  it('keeps tags in step with the diet flags', () => {
    for (const r of recipes) {
      if (r.diet.vegan) expect(r.diet.vegetarian, r.slug).toBe(true)
      if (r.tags.includes('vegan')) expect(r.diet.vegan, r.slug).toBe(true)
      if (r.tags.includes('vegetarian')) expect(r.diet.vegetarian, r.slug).toBe(true)
      if (r.tags.includes('gluten-free')) expect(r.diet.glutenFree, r.slug).toBe(true)
    }
  })
})

describe('planner with the real library', () => {
  const summaries = recipes as unknown as RecipeSummary[]
  it.each(['vegetarian', 'vegan'] as const)('fills every meal of a %s week', (diet) => {
    for (const focus of ['nigerian', 'africa'] as const) {
      for (const maxSpice of [1, 3]) {
        const plan = generatePlan(summaries, { diet, focus, maxSpice, servings: 4, seed: 5 }, 'p', 'Week')
        const slugs = plan.days.flatMap((d) => [d.breakfast, d.lunch, d.dinner])
        expect(slugs.filter(Boolean), `${focus}, spice ${maxSpice}`).toHaveLength(21)
      }
    }
  })
})
