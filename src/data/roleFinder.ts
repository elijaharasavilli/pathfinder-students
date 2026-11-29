import {
  Bell, BookOpen, Brush, CalendarCheck, Fingerprint, Gamepad2, Gift, HandHeart, Hammer, Heart, Lightbulb, Map, Megaphone, MessageCircle,
  Mic, Music, Paintbrush, Palette, PartyPopper, Puzzle, Search, Settings, Shield, Smartphone, Sparkles, Star, Trophy, Users, Wrench, Zap, type LucideIcon,
} from "lucide-react";
import type { TypeId } from "./thinkingTypes";

export const NOT_SURE = "e";
export type FinderOption = { id: string; label: string; icon: LucideIcon; types: Partial<Record<TypeId, number>>; why: string };
export type FinderQuestion = { id: string; text: string; options: FinderOption[] };

const o = (id: string, label: string, icon: LucideIcon, types: Partial<Record<TypeId, number>>, why: string): FinderOption => ({ id, label, icon, types, why });

/** 12 everyday questions. Type weights are internal and never shown while answering. */
export const FINDER_QUESTIONS: FinderQuestion[] = [
  { id: "q1", text: "You have a free day. What would you enjoy doing?", options: [
    o("a", "Making something new with your own hands", Hammer, { BUILD: 1 }, "making something new on a free day"),
    o("b", "Drawing, decorating, or making something beautiful", Paintbrush, { DESIGN: 1 }, "drawing or decorating on a free day"),
    o("c", "Solving puzzles or discovering interesting facts", Puzzle, { DATA: 1 }, "solving puzzles on a free day"),
    o("d", "Finding out the truth behind something mysterious", Search, { SECURE: 1 }, "uncovering mysteries on a free day"),
  ] },
  { id: "q2", text: "Your teacher gives your group a project. What would you like to do?", options: [
    o("a", "Make the main project", Wrench, { BUILD: 1 }, "making the main part of a group project"),
    o("b", "Make it look attractive and interesting", Palette, { DESIGN: 1 }, "making the group project look attractive"),
    o("c", "Organize the group and divide the work", Users, { PEOPLE: 1 }, "organizing your group and dividing the work"),
    o("d", "Make sure everything works together properly", Settings, { SYSTEMS: 1 }, "making sure the project works together properly"),
  ] },
  { id: "q3", text: "Something at home stops working. What would you do?", options: [
    o("a", "Try different ways to fix it", Wrench, { BUILD: 1 }, "trying different ways to fix things at home"),
    o("b", "Think of a better and easier way to use it", Lightbulb, { DESIGN: 1 }, "thinking of easier ways to use things"),
    o("c", "Look for clues to understand what happened", Search, { DATA: 1 }, "looking for clues when something breaks"),
    o("d", "Check which part caused the problem", Settings, { SYSTEMS: 1 }, "checking which part caused a problem"),
  ] },
  { id: "q4", text: "Your school is organizing a big event. Which job would you choose?", options: [
    o("a", "Prepare and build things needed for the event", Hammer, { BUILD: 1 }, "building things for the school event"),
    o("b", "Design posters and decorations", Brush, { DESIGN: 1 }, "designing posters and decorations"),
    o("c", "Plan the event and guide the team", CalendarCheck, { PEOPLE: 1 }, "planning the event and guiding the team"),
    o("d", "Make sure the lights, speakers, and equipment work", Music, { SYSTEMS: 1 }, "keeping the lights and speakers working"),
  ] },
  { id: "q5", text: "Which of these would make you most curious?", options: [
    o("a", "How are mobile games created?", Gamepad2, { BUILD: 1 }, "wondering how mobile games are created"),
    o("b", "Why do some apps look more beautiful than others?", Sparkles, { DESIGN: 1 }, "wondering why some apps look beautiful"),
    o("c", "Why do some YouTube videos get millions of views?", Star, { DATA: 1 }, "wondering why some videos get millions of views"),
    o("d", "How do hackers steal online accounts?", Fingerprint, { SECURE: 1 }, "wondering how accounts get stolen"),
  ] },
  { id: "q6", text: "What do you enjoy doing most?", options: [
    o("a", "Helping someone understand something difficult", HandHeart, { PEOPLE: 1 }, "helping others understand difficult things"),
    o("b", "Noticing mistakes or suspicious things others miss", Shield, { SECURE: 1 }, "noticing suspicious things others miss"),
    o("c", "Making things look neat and attractive", Sparkles, { DESIGN: 1 }, "making things look neat and attractive"),
    o("d", "Finding answers to tricky questions", Puzzle, { DATA: 1 }, "finding answers to tricky questions"),
  ] },
  { id: "q7", text: "Imagine you're creating a game with your friends. What would you choose?", options: [
    o("a", "Decide how the game works", Gamepad2, { BUILD: 1 }, "deciding how the game works"),
    o("b", "Create the characters and backgrounds", Paintbrush, { DESIGN: 1 }, "creating the game's characters"),
    o("c", "Find out what makes the game fun for players", Heart, { DATA: 1 }, "finding out what makes a game fun"),
    o("d", "Make sure the game works without problems", Settings, { SYSTEMS: 1 }, "making sure the game runs without problems"),
  ] },
  { id: "q8", text: "Which situation would make you happiest?", options: [
    o("a", "People enjoying something you created", PartyPopper, { BUILD: 1 }, "seeing people enjoy what you created"),
    o("b", "Discovering something nobody noticed before", Lightbulb, { DATA: 1 }, "discovering what nobody noticed"),
    o("c", "Fixing a difficult problem successfully", Zap, { SYSTEMS: 1 }, "fixing a difficult problem"),
    o("d", "Helping your team achieve something together", Users, { PEOPLE: 1 }, "helping your team succeed together"),
  ] },
  { id: "q9", text: "You receive a message saying, \"You won ₹50,000! Click here.\" What would you do?", options: [
    o("a", "Check whether the message is real or fake", Shield, { SECURE: 1 }, "checking whether a prize message is fake"),
    o("b", "Warn your friends and family", Megaphone, { PEOPLE: 1 }, "warning friends and family about the message"),
    o("c", "Wonder how many people receive these messages", MessageCircle, { DATA: 1 }, "wondering how many people get those messages"),
    o("d", "Think of a way to warn people before they click", Bell, { DESIGN: 1 }, "thinking of ways to warn people before they click"),
  ] },
  { id: "q10", text: "You can learn one new skill for free. What would you choose?", options: [
    o("a", "Creating a simple mobile game", Smartphone, { BUILD: 1 }, "learning to create a mobile game"),
    o("b", "Making beautiful pictures, posters, or app screens", Palette, { DESIGN: 1 }, "learning to make beautiful posters and screens"),
    o("c", "Understanding numbers and finding interesting patterns", Puzzle, { DATA: 1 }, "learning to find patterns in numbers"),
    o("d", "Learning how the internet and computers work together", Map, { SYSTEMS: 1 }, "learning how computers work together"),
  ] },
  { id: "q11", text: "How do you prefer spending time on a difficult task?", options: [
    o("a", "Working quietly and figuring things out step by step", BookOpen, { BUILD: 0.5, DATA: 0.5 }, "working quietly step by step"),
    o("b", "Discussing ideas and working with others", Mic, { PEOPLE: 1 }, "discussing ideas with others"),
    o("c", "Investigating what went wrong and fixing it", Search, { SYSTEMS: 0.5, SECURE: 0.5 }, "investigating what went wrong"),
    o("d", "Trying different creative ideas until something feels right", Sparkles, { DESIGN: 1 }, "trying creative ideas until it feels right"),
  ] },
  { id: "q12", text: "Imagine your future. Which achievement would make you most proud?", options: [
    o("a", "Creating something thousands of people use", Gift, { BUILD: 1 }, "creating something thousands of people use"),
    o("b", "Protecting people from online dangers", Shield, { SECURE: 1 }, "protecting people from online dangers"),
    o("c", "Discovering information that helps people make decisions", Lightbulb, { DATA: 1 }, "discovering information that helps decisions"),
    o("d", "Leading a team that creates something amazing", Trophy, { PEOPLE: 1 }, "leading a team to create something amazing"),
  ] },
];
