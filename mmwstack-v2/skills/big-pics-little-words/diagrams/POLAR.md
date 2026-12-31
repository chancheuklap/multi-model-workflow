# Polar Chart

**Best for:** one nonnegative quantitative series with a positive scale maximum across categories whose clockwise order is meaningful.

For category `i` of `N`, value `v`, center `(cx, cy)`, and outer radius `R`:

```text
theta_i = start_angle * π / 180 + clockwise_sign * 2π * i / N
radius_i = R * v / scale.max
x_i = cx + radius_i * cos(theta_i)
y_i = cy + radius_i * sin(theta_i)
```

Angles are expressed in radians for calculation; `start_angle` is supplied in degrees and defaults to `-90`, placing the first category at twelve o'clock. `clockwise_sign` is `+1` for the default clockwise order and `-1` otherwise.

The value ray is the line segment from `(cx, cy)` to `(x_i, y_i)`. Its visible length is exactly proportional to `v`. Endpoint circles have constant radius and encode no additional quantity. No filled sector may sit behind or beneath a value ray, because its area would compete with the declared radius encoding.

State the angular order and the radial scale. Start full-length rays at the center.

**Example.** Place demand by time window around a clock. A value of 20 extends twice as far as a value of 10.

**Check.** The last category should lead naturally back to the first. Verify the zero point and each radius.

[Original example · Request demand by UTC window · Polar chart](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-polar.html)
