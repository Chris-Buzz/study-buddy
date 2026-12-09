# Week 12: Binary search

Written for the study-buddy demo. Intro to programming, one lecture.

## The problem

You have a list of numbers in sorted order and you want to know where one value is, or whether it is there at all.
Linear search checks every item from the front, one by one.
On a list of a million items, linear search may need a million checks.

## The idea

Binary search looks at the middle item first.
If the middle item is the target, you are done.
If the target is smaller than the middle item, it can only be in the left half.
If the target is larger than the middle item, it can only be in the right half.
Each check throws away half of the items that are left.

## The steps

1. Set low to the first index and high to the last index.
2. While low is less than or equal to high, set mid to the index halfway between them.
3. If the item at mid is the target, return mid.
4. If the item at mid is smaller than the target, set low to mid + 1.
5. Otherwise, set high to mid - 1.
6. If the loop ends, the target is not in the list.

## A worked example

Search for 23 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91].
Start with low = 0 and high = 9, so mid = 4 and the item there is 16.
16 is smaller than 23, so low becomes 5.
Now mid = 7 and the item there is 56, which is larger, so high becomes 6.
Now mid = 5 and the item there is 23, so the search returns index 5 after three checks.

## Why it is fast

The number of checks grows with the logarithm of the list size, written O(log n).
Doubling the list adds only one more check.
A sorted list of a million items needs at most 20 checks.

## When you can use it

The list must be sorted first, or the halves mean nothing.
You must be able to jump straight to any index, which arrays allow and linked lists do not.
If you search the same list many times, sorting it once and then using binary search pays off.

## Common mistakes

Writing low < high instead of low <= high skips the last remaining item.
Setting low = mid instead of low = mid + 1 can loop forever when low and high are next to each other.
In languages with fixed-size integers, (low + high) / 2 can overflow, so write low + (high - low) / 2 instead.

## Check yourself

Trace the steps above by hand on a list of eight items, searching once for a value that is there and once for one that is not.
